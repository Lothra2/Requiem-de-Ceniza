// Fuego de verdad para el juego (23 dic 2026). Rick: "el fuego sea fuego imponente... las animaciones brutales".
// Un simulador de fluidos en 3D (rejilla MAC, advección de MacCormack, combustión con expansión, flotación, vorticidad y presión por
// SOR rojo y negro) que corre UNA vez, acá, y deja cada estallido, llama, bola, columna, onda y nube como dos canales por punto: calor y
// humo con su luz. `hojas.py` los pasa a pixel art (una rampa de índices que el juego pinta del color de cada elemento) y arma las hojas.
// La cámara es la del juego: ortográfica a 30 grados (una casilla de 16 unidades, 32 puntos de ancho por 16 de alto).
//   g++ -O3 -march=native -ffast-math -fopenmp fluido.cpp -o /tmp/fluido && /tmp/fluido <escena> <salida.bin> [semilla] [escala]
// Salida: cabecera de 5 enteros (cuadros, ancho, alto, ancla x, ancla y) y por cuadro cuatro planos de float: calor, cubre del humo, luz del
// humo, y cuánto fuego lo alumbra.
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <string>
#include <vector>
#include <algorithm>
#include <functional>
#include <omp.h>
using namespace std;
typedef vector<float> F;
static inline float cl(float x, float a, float b) { return x < a ? a : x > b ? b : x; }
static inline float ss(float a, float b, float x) { x = cl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }
// ------------------------------------------------------------------ ruido
static inline float h3(int x, int y, int z, int s) { unsigned h = x * 374761393u + y * 668265263u + z * 2147483647u + s * 1274126177u; h = (h ^ (h >> 13)) * 1274126177u; h ^= h >> 16; return (h & 0xffffff) / 16777215.f; }
static float rv(float x, float y, float z, int s) { int X = floorf(x), Y = floorf(y), Z = floorf(z); float a = x - X, b = y - Y, c = z - Z; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); c = c * c * (3 - 2 * c); float r = 0; for (int i = 0; i < 8; i++) r += h3(X + (i & 1), Y + ((i >> 1) & 1), Z + (i >> 2), s) * ((i & 1) ? a : 1 - a) * (((i >> 1) & 1) ? b : 1 - b) * ((i >> 2) ? c : 1 - c); return r; }
static float fbm(float x, float y, float z, int s) { return (rv(x, y, z, s) + 0.5f * rv(x * 2.03f, y * 2.03f, z * 2.03f, s + 7) + 0.25f * rv(x * 4.1f, y * 4.1f, z * 4.1f, s + 13)) / 1.75f; }

struct Sim {
  int nx, ny, nz; size_t N; float dt; int floorOn = 1;
  F u, v, w, T, D, Q, p, dv, a1, a2, b1, L; // velocidades, temperatura, humo, combustible, presión, divergencia pedida, auxiliares, luz
  // carácter
  float flota = 26, pesa = 3.0f, vort = 7, enfria = 1.1f, enfria4 = 2.6f, disipa = 0.5f, disipaS = 0, enfriaS = 0, quema = 9, calor = 1.6f, hollin = 0.9f, expande = 3.2f, turb = 0, turbS = 0.11f, viento[3] = {0, 0, 0}, freno = 0.15f;
  int x0, x1, y0, y1, z0, z1; int its = 46;
  inline size_t I(int i, int j, int k) const { return (size_t)k * ny * nx + (size_t)j * nx + i; }
  Sim(int a, int b, int c, float d) : nx(a), ny(b), nz(c), dt(d) { N = (size_t)a * b * c; for (F *f : {&u, &v, &w, &T, &D, &Q, &p, &dv, &a1, &a2, &b1, &L}) f->assign(N, 0.f); x0 = y0 = z0 = 1; x1 = nx - 2; y1 = ny - 2; z1 = nz - 2; }
  /** La caja donde pasa algo (lo demás no se calcula). */
  void caja(int m = 14) { int X0 = nx, X1 = 0, Y0 = ny, Y1 = 0, Z0 = nz, Z1 = 0;
#pragma omp parallel for reduction(min : X0, Y0, Z0) reduction(max : X1, Y1, Z1)
    for (int k = 0; k < nz; k++) for (int j = 0; j < ny; j++) for (int i = 0; i < nx; i++) { size_t q = I(i, j, k); if (T[q] > 0.01f || D[q] > 0.01f || Q[q] > 0.01f) { X0 = min(X0, i); X1 = max(X1, i); Y0 = min(Y0, j); Y1 = max(Y1, j); Z0 = min(Z0, k); Z1 = max(Z1, k); } }
    if (X1 < X0) { x0 = y0 = z0 = 1; x1 = nx - 2; y1 = ny - 2; z1 = nz - 2; return; }
    x0 = max(1, X0 - m); x1 = min(nx - 2, X1 + m); y0 = max(1, Y0 - m); y1 = min(ny - 2, Y1 + m); z0 = max(1, Z0 - m); z1 = min(nz - 2, Z1 + m); if (floorOn) z0 = 1; }
  inline float S(const F &f, float x, float y, float z) const { x = cl(x, 0.f, nx - 1.001f); y = cl(y, 0.f, ny - 1.001f); z = cl(z, 0.f, nz - 1.001f); int i = (int)x, j = (int)y, k = (int)z; float a = x - i, b = y - j, c = z - k; const float *q = &f[I(i, j, k)]; const size_t Y = nx, Z = (size_t)nx * ny;
    float r0 = (q[0] * (1 - a) + q[1] * a) * (1 - b) + (q[Y] * (1 - a) + q[Y + 1] * a) * b, r1 = (q[Z] * (1 - a) + q[Z + 1] * a) * (1 - b) + (q[Z + Y] * (1 - a) + q[Z + Y + 1] * a) * b; return r0 * (1 - c) + r1 * c; }
  inline void topes(const F &f, float x, float y, float z, float &mn, float &mx) const { x = cl(x, 0.f, nx - 1.001f); y = cl(y, 0.f, ny - 1.001f); z = cl(z, 0.f, nz - 1.001f); int i = (int)x, j = (int)y, k = (int)z; const float *q = &f[I(i, j, k)]; const size_t Y = nx, Z = (size_t)nx * ny; mn = 1e9; mx = -1e9; for (size_t o : {(size_t)0, (size_t)1, Y, Y + 1, Z, Z + 1, Z + Y, Z + Y + 1}) { float g = q[o]; mn = min(mn, g); mx = max(mx, g); } }
  /** La velocidad en el centro (o la cara) de un punto. */
  inline void vel(float x, float y, float z, float &a, float &b, float &c) const { a = S(u, x + 0.5f, y, z) + viento[0]; b = S(v, x, y + 0.5f, z) + viento[1]; c = S(w, x, y, z + 0.5f) + viento[2]; }
  /** Advección de MacCormack de un campo cuyo punto (i,j,k) está corrido (ox,oy,oz) del centro. */
  void lleva(F &f, float ox, float oy, float oz) {
#pragma omp parallel for collapse(2)
    for (int k = z0; k <= z1; k++) for (int j = y0; j <= y1; j++) for (int i = x0; i <= x1; i++) { float x = i + ox, y = j + oy, z = k + oz, a, b, c; vel(x, y, z, a, b, c); vel(x - a * dt * 0.5f, y - b * dt * 0.5f, z - c * dt * 0.5f, a, b, c); a1[I(i, j, k)] = S(f, i - a * dt, j - b * dt, k - c * dt); }
#pragma omp parallel for collapse(2)
    for (int k = z0; k <= z1; k++) for (int j = y0; j <= y1; j++) for (int i = x0; i <= x1; i++) { float x = i + ox, y = j + oy, z = k + oz, a, b, c; vel(x, y, z, a, b, c); float hx = x + a * dt * 0.5f, hy = y + b * dt * 0.5f, hz = z + c * dt * 0.5f, a3, b3, c3; vel(hx, hy, hz, a3, b3, c3); float at = S(a1, i + a3 * dt, j + b3 * dt, k + c3 * dt);
        vel(x, y, z, a, b, c); vel(x - a * dt * 0.5f, y - b * dt * 0.5f, z - c * dt * 0.5f, a, b, c); size_t q = I(i, j, k); float r = a1[q] + 0.5f * (f[q] - at), mn, mx; topes(f, i - a * dt, j - b * dt, k - c * dt, mn, mx); a2[q] = cl(r, mn, mx); }
#pragma omp parallel for collapse(2)
    for (int k = z0; k <= z1; k++) for (int j = y0; j <= y1; j++) for (int i = x0; i <= x1; i++) { size_t q = I(i, j, k); f[q] = a2[q]; } }
  void paso(int cuadro) {
    caja();
    // arde: el combustible se vuelve calor, hollín y gas que empuja
#pragma omp parallel for collapse(2)
    for (int k = z0; k <= z1; k++) for (int j = y0; j <= y1; j++) for (int i = x0; i <= x1; i++) { size_t q = I(i, j, k); dv[q] = 0; if (Q[q] > 1e-4f) { float qm = min(Q[q], quema * dt * (0.25f + Q[q]) * ss(0.12f, 0.45f, T[q] + 0.35f * Q[q])); Q[q] -= qm; T[q] += qm * calor; D[q] += qm * hollin; dv[q] = qm * expande / dt; }
        float t = T[q]; if (t > 1e-4f) { t = powf(1.f / (t * t * t) + 3 * enfria4 * dt, -1.f / 3) * expf(-enfria * dt) - enfriaS * dt; T[q] = t < 0 ? 0 : t; } // (lo que irradia, resuelto exacto: con el paso a mano lo más caliente se apagaba de golpe)
        float d = D[q] * expf(-disipa * dt) - disipaS * dt; D[q] = d < 0 ? 0 : d; }
    // lo caliente sube, el humo pesa; la turbulencia fina donde quema
#pragma omp parallel for collapse(2)
    for (int k = z0; k <= z1; k++) for (int j = y0; j <= y1; j++) for (int i = x0; i <= x1; i++) { size_t q = I(i, j, k); size_t qz = I(i, j, k - 1); float t = 0.5f * (T[q] + T[qz]), d = 0.5f * (D[q] + D[qz]); w[q] += dt * (flota * min(t, 1.6f) - pesa * d);
        if (turb > 0 && t > 0.05f) { float s = turbS, c = cuadro * 0.09f; float f = turb * dt * min(1.f, t); u[q] += f * (rv(i * s, j * s, k * s - c * 3, 71) - 0.5f); v[q] += f * (rv(i * s, j * s, k * s - c * 3, 72) - 0.5f); w[q] += 0.5f * f * (rv(i * s, j * s, k * s - c * 3, 73) - 0.5f); }
        float fr = 1 - freno * dt; u[q] *= fr; v[q] *= fr; w[q] *= fr; }
    // confinamiento de vorticidad: los rollos no se lavan
    if (vort > 0) {
#pragma omp parallel for collapse(2)
      for (int k = z0; k <= z1; k++) for (int j = y0; j <= y1; j++) for (int i = x0; i <= x1; i++) { size_t q = I(i, j, k); const size_t Y = nx, Z = (size_t)nx * ny; float wx = 0.5f * (w[q + Y] - w[q - Y] - v[q + Z] + v[q - Z]), wy = 0.5f * (u[q + Z] - u[q - Z] - w[q + 1] + w[q - 1]), wz = 0.5f * (v[q + 1] - v[q - 1] - u[q + Y] + u[q - Y]); a1[q] = wx; a2[q] = wy; b1[q] = wz; L[q] = sqrtf(wx * wx + wy * wy + wz * wz); }
#pragma omp parallel for collapse(2)
      for (int k = z0 + 1; k < z1; k++) for (int j = y0 + 1; j < y1; j++) for (int i = x0 + 1; i < x1; i++) { size_t q = I(i, j, k); const size_t Y = nx, Z = (size_t)nx * ny; float gx = L[q + 1] - L[q - 1], gy = L[q + Y] - L[q - Y], gz = L[q + Z] - L[q - Z], l = 1.f / (sqrtf(gx * gx + gy * gy + gz * gz) + 1e-5f); gx *= l; gy *= l; gz *= l; float e = vort * dt * min(1.f, 0.25f + T[q] + D[q]); u[q] += e * (gy * b1[q] - gz * a2[q]); v[q] += e * (gz * a1[q] - gx * b1[q]); w[q] += e * (gx * a2[q] - gy * a1[q]); }
    }
    presion();
    F nu = u, nv = v, nw = w; // (las tres se llevan con la misma velocidad)
    { F U = u, V = v, W = w; lleva(nu, -0.5f, 0, 0); lleva(nv, 0, -0.5f, 0); lleva(nw, 0, 0, -0.5f); }
    lleva(T, 0, 0, 0); lleva(D, 0, 0, 0); lleva(Q, 0, 0, 0); u.swap(nu); v.swap(nv); w.swap(nw);
  }
  void presion() {
    const size_t Y = nx, Z = (size_t)nx * ny;
    if (floorOn) { for (int j = 0; j < ny; j++) for (int i = 0; i < nx; i++) w[I(i, j, 1)] = 0; }
#pragma omp parallel for collapse(2)
    for (int k = z0; k <= z1; k++) for (int j = y0; j <= y1; j++) for (int i = x0; i <= x1; i++) { size_t q = I(i, j, k); b1[q] = (u[q + 1] - u[q] + v[q + Y] - v[q] + w[q + Z] - w[q]) - dv[q]; }
    const float om = 1.86f;
    for (int it = 0; it < its; it++) for (int c = 0; c < 2; c++)
#pragma omp parallel for collapse(2)
      for (int k = z0; k <= z1; k++) for (int j = y0; j <= y1; j++) for (int i = x0 + ((x0 + j + k + c) & 1); i <= x1; i += 2) { size_t q = I(i, j, k); float pb = (floorOn && k == 1) ? p[q] : p[q - Z]; float r = (p[q - 1] + p[q + 1] + p[q - Y] + p[q + Y] + pb + p[q + Z] - b1[q]) / 6.f; p[q] += om * (r - p[q]); }
#pragma omp parallel for collapse(2)
    for (int k = z0; k <= z1; k++) for (int j = y0; j <= y1; j++) for (int i = x0; i <= x1; i++) { size_t q = I(i, j, k); u[q] -= p[q] - p[q - 1]; v[q] -= p[q] - p[q - Y]; if (!(floorOn && k == 1)) w[q] -= p[q] - p[q - Z]; }
  }
};

// ------------------------------------------------------------------ la cámara
struct Vista { int W, H, ax, ay; float esc; float az; float cx, cy, cz; int parte; }; // parte: 0 todo, 1 lo de atrás del centro, 2 lo de adelante
/** Un cuadro: por punto, el calor (cuánto fuego se ve), cuánto tapa el humo, su luz y cuánto lo alumbra el fuego. `esc` puntos por celda de la rejilla. */
static void mirar(Sim &s, const Vista &V, float *cal, float *cub, float *luz, float *bra, float kf, float kh) {
  // la luz del fuego sobre el humo: la emisión difuminada (a media resolución)
  int mx = s.nx / 2, my = s.ny / 2, mz = s.nz / 2; F e((size_t)mx * my * mz, 0.f), g = e; auto M = [&](int i, int j, int k) { return (size_t)k * my * mx + (size_t)j * mx + i; };
#pragma omp parallel for collapse(2)
  for (int k = 0; k < mz; k++) for (int j = 0; j < my; j++) for (int i = 0; i < mx; i++) { float a = 0; for (int q = 0; q < 8; q++) { float t = s.T[s.I(i * 2 + (q & 1), j * 2 + ((q >> 1) & 1), k * 2 + (q >> 2))]; a += ss(0.18f, 0.9f, t); } e[M(i, j, k)] = a / 8; }
  for (int pas = 0; pas < 3; pas++) { int R = 4;
#pragma omp parallel for collapse(2)
    for (int k = 0; k < mz; k++) for (int j = 0; j < my; j++) { float a = 0; for (int i = -R; i < mx; i++) { if (i + R < mx) a += e[M(min(mx - 1, i + R), j, k)]; if (i - R - 1 >= 0) a -= e[M(i - R - 1, j, k)]; if (i >= 0) g[M(i, j, k)] = a / (2 * R + 1); } }
#pragma omp parallel for collapse(2)
    for (int k = 0; k < mz; k++) for (int i = 0; i < mx; i++) { float a = 0; for (int j = -R; j < my; j++) { if (j + R < my) a += g[M(i, j + R, k)]; if (j - R - 1 >= 0) a -= g[M(i, j - R - 1, k)]; if (j >= 0) e[M(i, j, k)] = a / (2 * R + 1); } }
#pragma omp parallel for collapse(2)
    for (int j = 0; j < my; j++) for (int i = 0; i < mx; i++) { float a = 0; vector<float> col(mz); for (int k = -R; k < mz; k++) { if (k + R < mz) a += e[M(i, j, k + R)]; if (k - R - 1 >= 0) a -= e[M(i, j, k - R - 1)]; if (k >= 0) col[k] = a / (2 * R + 1); } for (int k = 0; k < mz; k++) e[M(i, j, k)] = col[k]; } }
  // la sombra del humo: lo que hay encima (luz de arriba a la izquierda)
  F so(s.N, 0.f);
#pragma omp parallel for collapse(2)
  for (int j = 0; j < s.ny; j++) for (int i = 0; i < s.nx; i++) { float a = 0; for (int k = s.nz - 2; k > 0; k--) { size_t q = s.I(i, j, k); a = a * 0.985f + s.D[q]; so[q] = a; } }
  const float c30 = 0.8660254f, s30 = 0.5f, ca = cosf(V.az), sa = sinf(V.az), inv = 1.f / V.esc; const float LX = -0.52f, LY = -0.42f, LZ = 0.74f;
#pragma omp parallel for schedule(dynamic, 4)
  for (int y = 0; y < V.H; y++) for (int x = 0; x < V.W; x++) {
    float H = 0, A = 0, SL = 0, B = 0, Tr = 1; const int SUB = 2;
    for (int sb = 0; sb < SUB * SUB; sb++) { float px = (x + ((sb % SUB) + 0.5f) / SUB - V.ax) * inv, py = (V.ay - y - ((sb / SUB) + 0.5f) / SUB) * inv; Tr = 1;
      // el rayo: de cerca a lejos; P = centro + derecha*px + arriba*py + adentro*t. Derecha (1,0,0), adentro (0,c30,-s30), arriba (0,s30,c30)
      float far = (s.ny + s.nz) * 0.75f;
      for (float t = -far; t < far; t += 1.f) { float X = px, Yq = py * s30 + t * c30, Zq = py * c30 - t * s30; float gx = X * ca - Yq * sa + V.cx, gy = X * sa + Yq * ca + V.cy, gz = Zq + V.cz; if (gx < 1 || gy < 1 || gz < 1 || gx > s.nx - 2 || gy > s.ny - 2 || gz > s.nz - 2) continue;
        if (V.parte == 1 && Yq < 0) continue; if (V.parte == 2 && Yq >= 0) break;
        float d = s.S(s.D, gx, gy, gz), T = s.S(s.T, gx, gy, gz); if (d < 0.004f && T < 0.05f) continue;
        float f = ss(0.10f, 0.55f, T), af = 1 - expf(-kf * f), as = 1 - expf(-kh * d * (1 - 0.7f * f)); if (af > 1e-3f) { H += Tr * af * (0.25f + 0.75f * min(1.35f, T)); }
        if (as > 1e-3f) { float gxx = s.S(s.D, gx + 1.5f, gy, gz) - s.S(s.D, gx - 1.5f, gy, gz), gyy = s.S(s.D, gx, gy + 1.5f, gz) - s.S(s.D, gx, gy - 1.5f, gz), gzz = s.S(s.D, gx, gy, gz + 1.5f) - s.S(s.D, gx, gy, gz - 1.5f); float rx = gxx * ca + gyy * sa, ry = -gxx * sa + gyy * ca, l = sqrtf(rx * rx + ry * ry + gzz * gzz) + 1e-4f; float n = -(rx * LX + ry * LY + gzz * LZ) / l; float sh = expf(-0.05f * s.S(so, gx, gy, gz)); float br = e[M(min(mx - 1, (int)(gx * 0.5f)), min(my - 1, (int)(gy * 0.5f)), min(mz - 1, (int)(gz * 0.5f)))];
          float lu = 0.16f + 0.84f * max(0.f, 0.35f + 0.65f * n) * (0.3f + 0.7f * sh); A += Tr * as; SL += Tr * as * lu; B += Tr * as * br; }
        Tr *= (1 - af) * (1 - as); if (Tr < 0.01f) break; } }
    const float q = 1.f / (SUB * SUB); size_t o = (size_t)y * V.W + x; cal[o] = H * q; cub[o] = A * q; luz[o] = A > 1e-4f ? SL / A : 0; bra[o] = A > 1e-4f ? B / A : 0; } }

// ------------------------------------------------------------------ las escenas
struct Escena { int nx, ny, nz; float dt; int pasos, calienta, cada; vector<Vista> vistas; float kf, kh; function<void(Sim &)> carga; function<void(Sim &, int)> alimenta; };
static int SEM = 1;
static void bola(Sim &s, float cx, float cy, float cz, float r, float q, float t, float v, float rugoso, int sem, float hum = 0) {
#pragma omp parallel for collapse(2)
  for (int k = 1; k < s.nz - 1; k++) for (int j = 1; j < s.ny - 1; j++) for (int i = 1; i < s.nx - 1; i++) { float x = i - cx, y = j - cy, z = k - cz, d = sqrtf(x * x + y * y + z * z); if (d > r * 1.9f) continue; float n = fbm(x / r * 1.7f + 9, y / r * 1.7f + 5, z / r * 1.7f, sem) - 0.5f, e = r * (1 + rugoso * 2 * n), k1 = 1 - ss(e * 0.72f, e, d); if (k1 <= 0) continue; size_t o = s.I(i, j, k); float gr = ss(0.3f, 0.7f, fbm(x / r * 4.3f + 3, y / r * 4.3f, z / r * 4.3f, sem + 5)); s.Q[o] = max(s.Q[o], q * k1 * (0.35f + 1.2f * gr)); s.T[o] = max(s.T[o], t * k1 * (0.55f + 0.7f * (1 - gr))); s.D[o] = max(s.D[o], hum * k1); if (d > 0.5f && v != 0) { float a = v * k1 / d; s.u[o] += a * x; s.v[o] += a * y; s.w[o] += a * z; } } }

int main(int argc, char **argv) {
  string es = argc > 1 ? argv[1] : "estallido"; const char *sal = argc > 2 ? argv[2] : "/tmp/fx.bin"; SEM = argc > 3 ? atoi(argv[3]) : 1; float Z = argc > 4 ? atof(argv[4]) : 1.f, AG = argc > 5 ? atof(argv[5]) : 1.f; Z /= AG; // AG: se simula más chico y la cámara lo agranda // Z: tamaño (puntos del juego por la medida base)
  Escena E; E.kf = 0.34f; E.kh = 0.3f; E.calienta = 0; E.cada = 1; float R; int margen = 0; (void)margen;
  auto mk = [&](int a, int b, int c, float d) { E.nx = a; E.ny = b; E.nz = c; E.dt = d; };
  function<void(Sim &)> ajusta = [](Sim &) {};
  if (es == "estallido") { // Z = radio en puntos de la bola de fuego (18 chico, 40 mediano, 64 grande, 96 descomunal)
    R = Z; float g = R * 0.36f; int n = (int)(R * 4.4f) & ~1, m = (int)(R * 5.6f) & ~1; mk(n, n, m, 1.f / 48); E.pasos = 72; E.cada = 2; int W = (int)(R * 4.2f), H = (int)(R * 5.3f); E.vistas.push_back({W, H, W / 2, (int)(R * 4.3f), 1.f, 0.35f, n / 2.f, n / 2.f, 1.f, 0}); E.kf = 0.26f * 40 / (R + 8); E.kh = 0.24f * 40 / (R + 4);
    ajusta = [=](Sim &s) { s.flota = R * 9.5f; s.pesa = R * 0.2f; s.vort = 13; s.enfria = 0.9f; s.enfria4 = 1.5f; s.enfriaS = 0.35f; s.disipa = 1.1f; s.disipaS = 0.28f; s.quema = 5.5f; s.calor = 1.5f; s.hollin = 0.85f; s.expande = 1.9f; s.turb = R * 30; s.freno = 0.9f; };
    E.carga = [=](Sim &s) { bola(s, s.nx / 2.f, s.ny / 2.f, g * 1.0f, g, 1.5f, 1.3f, R * 6.5f, 0.6f, SEM); for (int q = 0; q < 9; q++) { float a = q * 0.698f + SEM, d = g * (0.7f + 0.75f * h3(q, SEM, 1, 5)); bola(s, s.nx / 2.f + cosf(a) * d, s.ny / 2.f + sinf(a) * d, g * (0.5f + 1.1f * h3(q, SEM, 2, 5)), g * (0.3f + 0.34f * h3(q, SEM, 3, 5)), 1.5f, 1.2f, R * 9.f, 0.7f, SEM * 31 + q); } };
    E.alimenta = [=](Sim &s, int f) { if (f == 3 || f == 6 || f == 10 || f == 14) { float a = f * 2.1f + SEM * 1.7f, d = g * 0.95f; bola(s, s.nx / 2.f + cosf(a) * d, s.ny / 2.f + sinf(a) * d, g * (1.1f + 0.14f * f), g * 0.46f, 1.5f, 1.2f, R * 6.f, 0.7f, SEM * 77 + f); } };
  } else if (es == "hoguera") { // Z = ancho del fuego en puntos; lazo de 32 cuadros (hojas.py lo cierra)
    R = Z * 0.5f; int n = max(44, (int)(Z * 2.1f)) & ~1, m = (int)(max(60.f, Z * 3.1f)) & ~1; mk(n, n, m, 1.f / 40); E.calienta = 70; E.pasos = 128; E.cada = 2; int W = (int)(Z * 1.7f), H = (int)(Z * 2.6f); E.vistas.push_back({W, H, W / 2, H - (int)(Z * 0.36f), 1.f, 0.4f, n / 2.f, n / 2.f, 1.f, 0}); E.kf = 0.62f; E.kh = 0.10f;
    ajusta = [=](Sim &s) { s.flota = 60 + Z * 4.4f; s.pesa = 2; s.vort = 7.5f; s.enfria = 1.7f; s.enfria4 = 2.4f; s.disipa = 3.2f; s.quema = 7; s.calor = 1.5f; s.hollin = 0.35f; s.expande = 0.9f; s.turb = 90 + Z * 9; s.freno = 0.4f; };
    E.carga = [](Sim &) {};
    E.alimenta = [=](Sim &s, int f) { float cx = s.nx / 2.f, cy = s.ny / 2.f, t = f * 0.085f; for (int k = 1; k < 4 + (int)(Z * 0.05f); k++) for (int j = 1; j < s.ny - 1; j++) for (int i = 1; i < s.nx - 1; i++) { float x = i - cx, y = j - cy, d = sqrtf(x * x + y * y) / R; if (d > 1.05f) continue; float n = fbm(x / R * 2.2f + 7, y / R * 2.2f + 3, t, SEM), k1 = (1 - ss(0.55f, 1.f, d)) * ss(0.3f, 0.62f, n + 0.22f * (1 - d)); size_t o = s.I(i, j, k); s.Q[o] = max(s.Q[o], 1.05f * k1); s.T[o] = max(s.T[o], 0.95f * k1); } };
  } else if (es == "bola") { // Z = radio de la bola en puntos; viento constante; 16 rumbos
    R = Z; int n = (int)(R * 11.5f) & ~1, m = (int)(R * 6.4f) & ~1; mk(n, m, m, 1.f / 48); E.calienta = 60; E.pasos = 96; E.cada = 2; int L = (int)(R * 15.f); for (int q = 0; q < 16; q++) { float az = q * 3.14159265f / 8; E.vistas.push_back({L, L, L / 2, L / 2, 1.f, -az, R * 2.4f, m / 2.f, m / 2.f, 0}); } E.kf = 0.95f * 8 / (R + 2); E.kh = 0.2f;
    ajusta = [=](Sim &s) { s.floorOn = 0; s.flota = R * 9.f; s.pesa = 0; s.vort = 14; s.enfria = 2.5f; s.enfria4 = 2.6f; s.enfriaS = 0.7f; s.disipa = 3.0f; s.disipaS = 0.5f; s.quema = 7; s.calor = 1.5f; s.hollin = 0.6f; s.expande = 0.7f; s.turb = R * 190; s.turbS = 1.5f / R; s.viento[0] = R * 17.f; s.freno = 3.f; };
    E.carga = [](Sim &) {};
    E.alimenta = [=](Sim &s, int f) { float cx = R * 2.4f, cy = s.ny / 2.f, cz = s.nz / 2.f;
#pragma omp parallel for collapse(2)
      for (int k = 1; k < s.nz - 1; k++) for (int j = 1; j < s.ny - 1; j++) for (int i = 1; i < s.nx - 1; i++) { float x = i - cx, y = j - cy, z = k - cz, d = sqrtf(x * x + y * y + z * z) / R; if (d > 1.2f) continue; float n = fbm(x / R * 1.9f - f * 0.42f, y / R * 1.9f + f * 0.05f, z / R * 1.9f, SEM), k1 = 1 - ss(0.5f, 0.95f, d * (1.45f - 0.85f * n)); if (k1 <= 0) continue; size_t o = s.I(i, j, k); s.Q[o] = max(s.Q[o], 1.15f * k1); s.T[o] = max(s.T[o], 1.25f * k1); s.u[o] *= 1 - 0.75f * k1; s.u[o] -= s.viento[0] * 0.66f * k1 * (d < 0.75f ? 1 : 0.45f); s.v[o] *= 1 - 0.5f * k1; s.w[o] *= 1 - 0.5f * k1; } };
  } else if (es == "columna") { // Z = ancho del chorro en puntos: sale del piso y sube
    R = Z * 0.5f; int n = (int)(Z * 3.4f) & ~1, m = (int)(Z * 7.8f) & ~1; mk(n, n, m, 1.f / 60); E.pasos = 84; E.cada = 2; int W = (int)(Z * 4.4f), H = (int)(Z * 7.1f); E.vistas.push_back({W, H, W / 2, H - (int)(Z * 0.8f), 1.f, 0.3f, n / 2.f, n / 2.f, 1.f, 0}); E.kf = 0.5f * 26 / Z; E.kh = 0.16f * 26 / Z;
    ajusta = [=](Sim &s) { s.flota = Z * 9.f; s.pesa = 2; s.vort = 19; s.enfria = 1.7f; s.enfria4 = 2.2f; s.enfriaS = 0.6f; s.disipa = 1.7f; s.disipaS = 0.4f; s.quema = 4.2f; s.calor = 1.5f; s.hollin = 0.8f; s.expande = 1.1f; s.turb = Z * 210; s.turbS = 4.6f / Z; s.freno = 0.7f; };
    E.carga = [=](Sim &s) { for (int q = 0; q < 5; q++) { float a = q * 1.2566f + SEM, d = R * 0.55f; bola(s, s.nx / 2.f + cosf(a) * d, s.ny / 2.f + sinf(a) * d, R * (0.3f + 0.5f * h3(q, SEM, 4, 9)), R * (0.42f + 0.3f * h3(q, SEM, 3, 9)), 1.3f, 1.1f, Z * (4.f + 4.f * h3(q, SEM, 5, 9)), 0.9f, SEM * 13 + q); } };
    E.alimenta = [=](Sim &s, int f) { float en = f < 30 ? 1 : f < 42 ? 1 - (f - 30) / 12.f : 0; if (en <= 0) return; float cx = s.nx / 2.f, cy = s.ny / 2.f; for (int k = 1; k < 8; k++) for (int j = 1; j < s.ny - 1; j++) for (int i = 1; i < s.nx - 1; i++) { float x = i - cx, y = j - cy, d = sqrtf(x * x + y * y) / R; if (d > 1.1f) continue; float n = fbm(x / R * 2.4f + 3, y / R * 2.4f, f * 0.32f, SEM), k1 = (1 - ss(0.55f, 1.0f, d * (1.45f - 0.8f * n))) * en; size_t o = s.I(i, j, k); s.Q[o] = max(s.Q[o], 1.3f * k1); s.T[o] = max(s.T[o], 1.2f * k1); if (k1 > 0) s.w[o] += (Z * 19.f * (0.6f + 0.8f * n) - s.w[o]) * min(1.f, k1); } };
  } else if (es == "onda") { // Z = radio final del aro en puntos; todo, y lo de adelante del centro (para partirlo en dos capas)
    R = Z / 1.41421f; int n = (int)(R * 2.8f) & ~1, m = max(44, (int)(R * 1.15f)) & ~1; mk(n, n, m, 1.f / 48); E.pasos = 48; E.cada = 2; int W = (int)(Z * 2.7f), H = (int)(Z * 2.15f); for (int q : {0, 2}) E.vistas.push_back({W, H, W / 2, (int)(Z * 1.4f), 1.41421f, 0.785398f, n / 2.f, n / 2.f, 1.f, q}); E.kf = 0.75f * 45 / (R + 10); E.kh = 0.2f;
    ajusta = [=](Sim &s) { s.flota = R * 11.f; s.pesa = 1; s.vort = 13; s.enfria = 2.4f; s.enfria4 = 2.4f; s.enfriaS = 0.9f; s.disipa = 2.4f; s.disipaS = 0.4f; s.quema = 7; s.calor = 1.5f; s.hollin = 0.6f; s.expande = 0.5f; s.turb = R * 45; s.turbS = 5.f / R; s.freno = 1.2f; };
    E.carga = [](Sim &) {};
    E.alimenta = [=](Sim &s, int f) { float u = f / 22.f; if (u > 1) return; float r = R * (0.08f + 0.94f * (1 - (1 - u) * (1 - u))), v = R * 48 / 22.f * 1.9f * (1 - u), g = max(2.2f, R * 0.062f) * (1 - 0.25f * u), cx = s.nx / 2.f, cy = s.ny / 2.f;
#pragma omp parallel for collapse(2)
      for (int k = 1; k < 3 + (int)(g * 2); k++) for (int j = 1; j < s.ny - 1; j++) for (int i = 1; i < s.nx - 1; i++) { float x = i - cx, y = j - cy, d = sqrtf(x * x + y * y), z = k - g * 0.6f, a = atan2f(y, x), n = fbm(cosf(a) * 7 + 9, sinf(a) * 7 + 9, f * 0.11f, SEM), am = ss(0.36f, 0.62f, n), rr = r * (0.94f + 0.12f * n), e = sqrtf((d - rr) * (d - rr) + z * z) / (g * (0.45f + 1.1f * am)); if (e > 1) continue; float k1 = (1 - ss(0.5f, 1.f, e)) * (0.35f + 0.65f * am); size_t o = s.I(i, j, k); s.Q[o] = max(s.Q[o], 1.35f * k1); s.T[o] = max(s.T[o], 1.15f * k1); if (d > 1) { s.u[o] += (v * x / d - s.u[o]) * 0.5f * k1; s.v[o] += (v * y / d - s.v[o]) * 0.5f * k1; s.w[o] += R * 0.9f * am * k1; } } };
  } else if (es == "nube") { // Z = radio en puntos: gas pesado que se arrastra y se enrosca (lazo de 32)
    R = Z / 1.41421f; int n = (int)(R * 3.4f) & ~1, m = max(36, (int)(R * 1.5f)) & ~1; mk(n, n, m, 1.f / 24); E.calienta = 70; E.pasos = 128; E.cada = 2; int W = (int)(Z * 3.1f), H = (int)(Z * 2.3f); E.vistas.push_back({W, H, W / 2, (int)(Z * 1.45f), 1.41421f, 0.785398f, n / 2.f, n / 2.f, 1.f, 0}); E.kf = 0.0f; E.kh = 0.22f * 37 / R;
    ajusta = [=](Sim &s) { s.flota = R * 3.4f; s.pesa = R * 0.22f; s.vort = 6; s.enfria = 1.3f; s.enfria4 = 0.0001f; s.disipa = 0.6f; s.disipaS = 0.24f; s.quema = 0; s.turb = R * 5.f; s.turbS = 2.4f / R; s.freno = 0.8f; };
    E.carga = [](Sim &) {};
    E.alimenta = [=](Sim &s, int f) { float cx = s.nx / 2.f, cy = s.ny / 2.f, t = f * 0.022f; for (int k = 1; k < 7; k++) for (int j = 1; j < s.ny - 1; j++) for (int i = 1; i < s.nx - 1; i++) { float x = i - cx, y = j - cy, d = sqrtf(x * x + y * y) / R; if (d > 0.95f) continue; float n = 0.72f * rv(x / R * 2.5f + 7, y / R * 2.5f + 3, t * 1.4f, SEM) + 0.28f * rv(x / R * 6.f + 1, y / R * 6.f + 9, t * 2.6f, SEM + 5), k1 = (1 - ss(0.6f, 0.95f, d)) * ss(0.5f, 0.68f, n); size_t o = s.I(i, j, k); s.D[o] = max(s.D[o], 1.1f * k1); s.T[o] = max(s.T[o], 0.8f * k1); float gi = R * 1.4f * s.dt; s.u[o] += -y / R * gi; s.v[o] += x / R * gi; } };
  } else if (es == "polvo") { // Z = radio en puntos: el golpe contra el piso levanta un aro de tierra (de una vez)
    R = Z / 1.41421f; int n = (int)(R * 3.4f) & ~1, m = max(40, (int)(R * 1.9f)) & ~1; mk(n, n, m, 1.f / 40); E.pasos = 60; E.cada = 2; int W = (int)(Z * 3.2f), H = (int)(Z * 2.6f); for (int q : {0, 2}) E.vistas.push_back({W, H, W / 2, (int)(Z * 1.75f), 1.41421f, 0.785398f, n / 2.f, n / 2.f, 1.f, q}); E.kf = 0; E.kh = 0.26f * 31 / R;
    ajusta = [=](Sim &s) { s.flota = R * 6.5f; s.pesa = R * 0.2f; s.vort = 13; s.enfria = 1.5f; s.enfria4 = 0.0001f; s.disipa = 0.9f; s.disipaS = 0.42f; s.quema = 0; s.turb = R * 24; s.turbS = 4.5f / R; s.freno = 2.0f; };
    E.carga = [=](Sim &s) { float cx = s.nx / 2.f, cy = s.ny / 2.f; for (int k = 1; k < (int)(R * 0.3f) + 3; k++) for (int j = 1; j < s.ny - 1; j++) for (int i = 1; i < s.nx - 1; i++) { float x = i - cx, y = j - cy, d = sqrtf(x * x + y * y) / R, a = atan2f(y, x); if (d > 0.72f) continue; float n = fbm(cosf(a) * 6 + 7 + d, sinf(a) * 6 + 3, k * 0.12f + d * 3, SEM), k1 = (1 - ss(0.45f, 0.7f, d * (1.3f - 0.6f * n))) * ss(0.25f, 0.55f, n) * (1 - k / (R * 0.3f + 4)); size_t o = s.I(i, j, k); s.D[o] = 1.9f * k1; s.T[o] = 0.9f * k1 * n; float v = R * 12.f * k1 * (0.3f + 1.2f * n); if (d > 0.01f) { s.u[o] += v * x / (d * R); s.v[o] += v * y / (d * R); } s.w[o] += R * 3.2f * k1 * n; } };
    E.alimenta = [](Sim &, int) {};
  } else if (es == "remolino" || es == "vortice" || es == "remolino_f") { // Z = radio en puntos: el embudo que camina (remolino, y con fuego), o el viento que da vueltas alrededor de alguien (vortice). Lazo de 32
    const bool emb = es != "vortice", fu = es == "remolino_f"; R = Z / 1.41421f; float al = emb ? R * 3.6f : R * 1.25f; int n = (int)(R * (emb ? 3.2f : 2.9f)) & ~1, m = max(36, (int)(al * 1.25f)) & ~1; mk(n, n, m, 1.f / 40); E.calienta = 70; E.pasos = 128; E.cada = 2; int W = (int)(Z * (emb ? 3.0f : 2.8f)), H = (int)(Z * (emb ? 5.0f : 2.5f)); for (int q : {0, 2}) E.vistas.push_back({W, H, W / 2, H - (int)(Z * (emb ? 0.75f : 0.98f)), 1.41421f, 0.785398f, n / 2.f, n / 2.f, 1.f, q}); E.kf = fu ? 0.5f * 26 / (R + 6) : 0; E.kh = (emb ? 0.36f : 0.3f) * 31 / (R + 6);
    ajusta = [=](Sim &s) { s.flota = fu ? R * 4.f : 0; s.pesa = 0; s.vort = 9; s.enfria = fu ? 2.2f : 1.f; s.enfria4 = fu ? 2.f : 0.0001f; s.disipa = emb ? 3.0f : 2.6f; s.disipaS = 0.55f; s.quema = 7; s.calor = 1.5f; s.hollin = 0.5f; s.expande = 0.3f; s.turb = 0; s.freno = 0.2f; };
    E.carga = [](Sim &) {};
    E.alimenta = [=](Sim &s, int f) { float cx = s.nx / 2.f, cy = s.ny / 2.f, t = f / 40.f, V0 = R * (emb ? 15.f : 11.f), W0 = R * (emb ? 7.f : 2.6f);
#pragma omp parallel for collapse(2)
      for (int k = 1; k < s.nz - 1; k++) for (int j = 1; j < s.ny - 1; j++) for (int i = 1; i < s.nx - 1; i++) { float h = k / al; if (h > 1.12f) continue; float ex = emb ? cx + R * 0.24f * h * sinf(t * 3.9f + h * 3.4f) : cx, ey = emb ? cy + R * 0.24f * h * cosf(t * 3.9f + h * 3.4f) : cy, x = i - ex, y = j - ey, d = sqrtf(x * x + y * y) + 1e-3f, rf = emb ? R * (0.2f + 0.6f * powf(h, 1.15f)) : R * (0.8f + 0.16f * h), q = d / rf; if (q > 2.2f) continue;
          float vt = V0 * q * expf(0.5f * (1 - q * q)) * (emb ? 0.7f + 0.5f * (1 - h) : 1), vz = W0 * expf(-2.5f * (q - 0.95f) * (q - 0.95f)) * (1 - ss(0.75f, 1.1f, h)), k1 = min(1.f, 9 * s.dt); size_t o = s.I(i, j, k); s.u[o] += (-y / d * vt - x / d * V0 * 0.05f * (q - 1) - s.u[o]) * k1; s.v[o] += (x / d * vt - y / d * V0 * 0.05f * (q - 1) - s.v[o]) * k1; s.w[o] += (vz - s.w[o]) * k1;
          float a = atan2f(y, x) - t * (emb ? 11.f : 7.f) + h * (emb ? 4.2f : 2.6f), nn = fbm(cosf(a) * (emb ? 1.7f : 2.6f) + 5, sinf(a) * (emb ? 1.7f : 2.6f) + 5, h * (emb ? 5.f : 4.f) - t * 1.6f, SEM), pa = expf(-powf((q - 0.96f) / (emb ? 0.3f : 0.13f), 2)) * ss(0.52f, 0.68f, nn) * (1 - ss(0.62f, 0.98f, h + 0.5f * (nn - 0.55f))); if (!emb) pa *= 1 - ss(0.35f, 0.95f, h + 0.35f * (nn - 0.5f));
          if (emb && k < 4 + R * 0.12f) { float qb = d / (R * 0.62f); pa = max(pa, expf(-powf((qb - 0.9f) / 0.42f, 2)) * ss(0.44f, 0.62f, nn) * 0.9f); }
          if (pa > 0.02f) { if (fu) s.Q[o] = max(s.Q[o], pa * 1.1f), s.T[o] = max(s.T[o], pa * 0.95f); else s.D[o] = max(s.D[o], pa * 1.15f); } } };
  } else if (es == "nubarron") { // Z = radio en puntos: la nube de tormenta que cuelga sobre alguien (panza oscura y pareja, copete de coliflor). El ancla es la panza. Lazo de 32
    R = Z / 1.41421f; int n = (int)(R * 3.1f) & ~1, m = (int)(R * 1.9f) & ~1; mk(n, n, m, 1.f / 24); E.calienta = 90; E.pasos = 128; E.cada = 2; int W = (int)(Z * 2.9f), H = (int)(Z * 2.1f); const float z0 = R * 0.4f; E.vistas.push_back({W, H, W / 2, (int)(Z * 1.35f), 1.41421f, 0.785398f, n / 2.f, n / 2.f, z0, 0}); E.kf = 0; E.kh = 0.5f * 37 / R;
    ajusta = [=](Sim &s) { s.floorOn = 0; s.flota = R * 4.6f; s.pesa = R * 0.35f; s.vort = 8; s.enfria = 1.5f; s.enfria4 = 0.0001f; s.disipa = 0.5f; s.disipaS = 0.3f; s.quema = 0; s.turb = R * 4.f; s.turbS = 2.6f / R; s.freno = 0.9f; };
    E.carga = [](Sim &) {};
    E.alimenta = [=](Sim &s, int f) { float cx = s.nx / 2.f, cy = s.ny / 2.f, t = f * 0.02f;
#pragma omp parallel for collapse(2)
      for (int k = 1; k < s.nz - 1; k++) for (int j = 1; j < s.ny - 1; j++) for (int i = 1; i < s.nx - 1; i++) { float x = i - cx, y = j - cy, z = k - z0, d = sqrtf(x * x + y * y) / R; if (d > 1.05f || fabsf(z) > R * 0.2f) continue; float n = 0.7f * rv(x / R * 2.7f + 7, y / R * 2.7f + 3, t * 1.3f, SEM) + 0.3f * rv(x / R * 6.5f + 1, y / R * 6.5f + 9, t * 2.4f, SEM + 5), bo = 1 - ss(0.62f, 1.0f, d + 0.35f * (0.5f - n)), g = R * (0.09f + 0.1f * n); float k1 = bo * (1 - ss(g * 0.6f, g, fabsf(z))); if (k1 <= 0) continue; size_t o = s.I(i, j, k); s.D[o] = max(s.D[o], 1.05f * k1); s.T[o] = max(s.T[o], k1 * ss(0.5f, 0.7f, n) * 0.95f); float gi = R * 0.7f * s.dt; s.u[o] += -y / R * gi; s.v[o] += x / R * gi; } };
  } else { fprintf(stderr, "no conozco la escena %s\n", es.c_str()); return 1; }
  if (AG != 1) for (auto &v : E.vistas) { v.W = (int)(v.W * AG); v.H = (int)(v.H * AG); v.ax = (int)(v.ax * AG); v.ay = (int)(v.ay * AG); v.esc *= AG; }
  Sim s(E.nx, E.ny, E.nz, E.dt); ajusta(s); E.carga(s); double t0 = omp_get_wtime(); int nc = 0; const int cu = (E.pasos + E.cada - 1) / E.cada; size_t PT = 0; for (auto &v : E.vistas) PT += (size_t)v.W * v.H; vector<float> buf(PT * 4);
  FILE *f = fopen(sal, "wb"); int nv = E.vistas.size(); int cab[2] = {cu, nv}; fwrite(cab, 4, 2, f); for (auto &v : E.vistas) { int q[4] = {v.W, v.H, v.ax, v.ay}; fwrite(q, 4, 4, f); }
  for (int q = 0; q < E.calienta + E.pasos; q++) { E.alimenta(s, q); int c = q - E.calienta; if (c >= 0 && c % E.cada == 0) { size_t o = 0; for (auto &v : E.vistas) { size_t n = (size_t)v.W * v.H; float *b = &buf[o]; mirar(s, v, b, b + n, b + 2 * n, b + 3 * n, E.kf, E.kh); o += n * 4; } fwrite(buf.data(), 4, PT * 4, f); nc++; } s.paso(q); }
  fclose(f); fprintf(stderr, "%s sem %d z %.0f: rejilla %dx%dx%d, %d cuadros, %d vistas, %.1f s\n", es.c_str(), SEM, Z, E.nx, E.ny, E.nz, nc, nv, omp_get_wtime() - t0); return 0;
}
