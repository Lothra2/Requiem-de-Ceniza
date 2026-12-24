// La piel de los objetos del mundo (23 dic 2026). Lo que hornea el motor son formas limpias: la rampa del material, su grano y su patrón. De cerca se leían como
// piedra de plástico, techos de juguete y maderas recién cepilladas. Acá cada punto ya horneado vuelve a su material y a su escalón de la rampa (los colores del motor
// son exactos: la rampa con dos intermedios) y se le corre el escalón según lo que le pasó: manchas, grano, grietas talladas con su canto de luz, cantos gastados,
// sombra en los rincones, chorreras, mugre al pie, musgo, tejas desparejas, revoque caído con el ladrillo a la vista, óxido. Todo sale del punto EN EL MUNDO (de la
// normal y el alto horneados), así la textura está pegada a la piedra, y de la misma rampa y la misma trama: sigue siendo el mismo pixel art, sin un color de más.
//   g++ -O3 -march=x86-64-v2 -shared -fPIC -o /tmp/enriquecer.so enriquecer.cpp      (lo llama enriquecer.py)
#include <cmath>
#include <cstdint>
#include <vector>
#include <algorithm>
typedef uint8_t u8; typedef uint32_t u32;
static const float KZ = 1.2247449f;
static const int BAY[16] = {0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5};
static inline u32 mz(u32 h) { h ^= h >> 15; h *= 0x2c1b3c6du; h ^= h >> 12; h *= 0x297a2d39u; h ^= h >> 15; return h; }
static inline float h3(int x, int y, int z, u32 s) { return (mz((u32)x * 73856093u ^ (u32)y * 19349663u ^ (u32)z * 83492791u ^ s * 2654435761u) & 0xffffff) / 16777216.f; }
static inline float sm(float t) { return t * t * (3 - 2 * t); }
static float vn(float x, float y, float z, u32 s) { int X = (int)floorf(x), Y = (int)floorf(y), Z = (int)floorf(z); float u = sm(x - X), v = sm(y - Y), w = sm(z - Z); auto L = [](float a, float b, float t) { return a + (b - a) * t; };
  return L(L(L(h3(X, Y, Z, s), h3(X + 1, Y, Z, s), u), L(h3(X, Y + 1, Z, s), h3(X + 1, Y + 1, Z, s), u), v), L(L(h3(X, Y, Z + 1, s), h3(X + 1, Y, Z + 1, s), u), L(h3(X, Y + 1, Z + 1, s), h3(X + 1, Y + 1, Z + 1, s), u), v), w); }
static float fbm(float x, float y, float z, u32 s, int o = 3) { float a = 0.5f, r = 0, t = 0; for (int i = 0; i < o; i++) { r += a * vn(x, y, z, s + i * 17); t += a; a *= 0.5f; x *= 2.03f; y *= 2.03f; z *= 2.03f; } return r / t; }
/** Voronoi: distancia a la frontera entre las dos celdas más cercanas (en celdas) y el número de la celda. */
static float borde(float x, float y, float z, u32 s, float *id) { int X = (int)floorf(x), Y = (int)floorf(y), Z = (int)floorf(z); float f1 = 9, f2 = 9; float q = 0, q2 = 0; for (int a = -1; a <= 1; a++) for (int b = -1; b <= 1; b++) for (int c = -1; c <= 1; c++) { int i = X + a, j = Y + b, k = Z + c; float dx = i + h3(i, j, k, s) - x, dy = j + h3(i, j, k, s + 5) - y, dz = k + h3(i, j, k, s + 9) - z, d = dx * dx + dy * dy + dz * dz; if (d < f1) { f2 = f1; q2 = q; f1 = d; q = h3(i, j, k, s + 13); } else if (d < f2) { f2 = d; q2 = h3(i, j, k, s + 13); } } if (id) *id = q; else { float par = (q + q2) * 7.31f; par -= floorf(par); if (par < 0.52f) return 9; } return (sqrtf(f2) - sqrtf(f1)) * 0.5f; }
static inline float ss(float a, float b, float x) { float t = std::min(1.f, std::max(0.f, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
enum { NADA, PIEDRA, MADERA, TEJA, PIZARRA, REVOQUE, METAL, TIERRA, HOJA, NIEVE, LADRILLO, TELA, HUESO, PAJA, ORO, HIELO };
extern "C" {
/**
 * mat[i]: índice del material del punto (-1 no se toca), lev[i] su escalón. clase[m], nlev[m] y tabla[m][64][3] los colores por escalón. tema: [musgo 0..1, mugre 0..1, grietas 0..1, chorreras 0..1,
 * desgaste 0..1, seco 0..1 (menos musgo, más polvo arriba), escarcha 0..1, algas 0..1]. iMusgo, iMugre, iLadrillo, iOxido, iPolvo: los materiales que se ponen encima (-1 ninguno).
 */
void enriquecer(int W, int H, const u8 *rgba, const u8 *nr, const u8 *al, float ax, float ay, const int32_t *mat, const u8 *lev, const int32_t *clase, const int32_t *nlev, const u8 *tabla, const float *tema, const int32_t *extra, u32 sem, float fuerza, u8 *out) {
  int N = W * H; std::vector<float> px(N), py(N), pz(N), nx(N), ny(N), nz(N), dep(N); std::vector<u8> ok(N, 0), rel(N, 0);
  for (int i = 0; i < N * 4; i++) out[i] = rgba[i];
  for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) { int i = y * W + x; if (rgba[i * 4 + 3] < 200) continue; ok[i] = 1; float a = nr[i * 4 + 3] / 255.f; if (a < 0.3f || (a < 0.62f && a > 0.38f)) continue; rel[i] = 1; float z = al[i * 4] + al[i * 4 + 1] / 255.f, sx = x - ax, sy = y - ay, S = 2 * (sy + KZ * z), D = sx; px[i] = (S + D) * 0.5f; py[i] = (S - D) * 0.5f; pz[i] = z;
    float n0 = nr[i * 4] / 127.5f - 1, n1 = nr[i * 4 + 1] / 127.5f - 1, n2 = nr[i * 4 + 2] / 127.5f - 1, l = sqrtf(n0 * n0 + n1 * n1 + n2 * n2) + 1e-6f; nx[i] = n0 / l; ny[i] = n1 / l; nz[i] = n2 / l; dep[i] = (px[i] + py[i] + pz[i] / KZ) * 0.6123f; }
  // la grieta: qué tan cerca está el punto de una (0 en la raya), con el camino torcido y solo a ratos
  auto grieta = [&](int i, float celda, float corte) -> float { float X = px[i], Y = py[i], Z = pz[i], w = 5.5f; float a = X + w * (vn(X * 0.09f, Y * 0.09f, Z * 0.09f, sem + 71) - 0.5f) * 2, b = Y + w * (vn(X * 0.09f, Y * 0.09f, Z * 0.09f, sem + 72) - 0.5f) * 2, c = Z + w * (vn(X * 0.09f, Y * 0.09f, Z * 0.09f, sem + 73) - 0.5f) * 2; float m = fbm(X * 0.021f, Y * 0.021f, Z * 0.021f, sem + 80, 2); if (m < corte) return 9; return borde(a / celda, b / celda, c / celda, sem + 31, nullptr) * celda * (1 + 3 * std::max(0.f, corte + 0.05f - m)); };
  std::vector<float> gr(N, 9.f), cae(N, 0.f);
  float kM = tema[0], kMug = tema[1], kG = tema[2], kC = tema[3], kD = tema[4], seco = tema[5], esc = tema[6], alg = tema[7];
  for (int i = 0; i < N; i++) if (rel[i] && mat[i] >= 0) { int c = clase[mat[i]]; if (c == PIEDRA || c == LADRILLO || c == HIELO) gr[i] = grieta(i, c == LADRILLO ? 34 : 27, 0.62f - 0.12f * kG); else if (c == REVOQUE) { gr[i] = grieta(i, 38, 0.5f); float q = fbm(px[i] * 0.045f, py[i] * 0.045f, pz[i] * 0.05f, sem + 91, 3) + 0.10f * (vn(px[i] * 0.3f, py[i] * 0.3f, pz[i] * 0.3f, sem + 92) - 0.5f) + 0.10f * ss(22, 0, pz[i]); cae[i] = q > 0.60f ? 1 : 0; } }
  for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) { int i = y * W + x; if (!rel[i] || mat[i] < 0) continue; int m = mat[i], c = clase[m]; if (c == NADA) continue; float X = px[i], Y = py[i], Z = pz[i], NX = nx[i], NY = ny[i], NZ = nz[i], d = 0; int nl = nlev[m]; float esca = nl / 19.f; // (los cambios se piensan en una rampa de 19 escalones)
    // ---- la forma: cantos que sobresalen y rincones, con las normales de alrededor; lo que tiene algo más adelante pegado recibe su sombra
    float cv = 0, cn = 0, ao = 0, fil = 0; static const int VX[8] = {1, -1, 0, 0, 1, 1, -1, -1}, VY[8] = {0, 0, 1, -1, 1, -1, 1, -1};
    for (int k = 0; k < 8; k++) for (int r = 1; r <= 3; r++) { int u = x + VX[k] * r, v = y + VY[k] * r; if (u < 0 || v < 0 || u >= W || v >= H) { if (r == 1) fil += 1; break; } int j = v * W + u; if (!ok[j]) { if (r == 1) fil += 1; break; } if (!rel[j]) break; float dd = dep[j] - dep[i]; if (dd > 4.5f + r) { ao += (1 - (r - 1) / 3.f) * std::min(1.f, dd / 12); break; } if (dd < -4.5f - r) { if (r == 1) fil += 0.7f; break; } if (r <= 2) { float ex = px[j] - X, ey = py[j] - Y, ez = pz[j] - Z, L2 = ex * ex + ey * ey + ez * ez + 0.5f; cv += ((nx[j] - NX) * ex + (ny[j] - NY) * ey + (nz[j] - NZ) * ez) / sqrtf(L2) / r; cn += 1.f / r; } }
    cv = cn > 0 ? cv / cn : 0; float canto = std::min(1.f, std::max(0.f, cv * 3.2f)), rincon = std::min(1.f, std::max(0.f, -cv * 3.2f)); ao = std::min(1.f, ao / 3.2f); fil = std::min(1.f, fil / 3);
    float roto = fbm(X * 0.19f, Y * 0.19f, Z * 0.19f, sem + 3, 2), gran = h3((int)floorf(X * 0.9f), (int)floorf(Y * 0.9f), (int)floorf(Z * 0.9f), sem + 4) - 0.5f, man = fbm(X * 0.036f, Y * 0.036f, Z * 0.036f, sem + 5, 3) - 0.5f, man2 = fbm(X * 0.13f, Y * 0.13f, Z * 0.13f, sem + 6, 2) - 0.5f; int pone = -1; float lv = lev[i], base = -1;
    // la chorrera: rayas de agua sucia que bajan por lo parado, más juntas donde el muro mira al costado
    float tx = -NY, ty = NX, tl = sqrtf(tx * tx + ty * ty) + 1e-5f, U = (X * tx + Y * ty) / tl, chor = 0; if (NZ < 0.35f) { float a = vn(U * 0.42f, Z * 0.028f, 3.7f, sem + 8), b = vn(U * 0.11f, Z * 0.012f, 9.1f, sem + 9); chor = ss(0.62f, 0.86f, a) * ss(0.42f, 0.7f, b); }
    float pie = ss(15, 0, Z + 9 * (roto - 0.5f)); // (el pie: lo que toca el piso junta tierra)
    switch (c) {
      case PIEDRA: case LADRILLO: case HIELO: { float g = gr[i]; d += man * 6.5f + man2 * 4.2f + gran * 1.7f; if (g < 0.62f) d -= 6.5f; else if (g < 1.25f) d -= 1.6f; if (y > 0 && rel[i - W] && gr[i - W] < 0.62f && g >= 0.62f) d += 2.4f;
        d += canto * (roto > 0.36f ? 3.6f : -2.4f) * kD; d -= rincon * 3.4f; float po = vn(X * 0.55f, Y * 0.55f, Z * 0.55f, sem + 11); if (po > 0.86f) d -= 2.8f; else if (po < 0.1f) d += 1.4f; d -= chor * 3.4f * kC; break; }
      case MADERA: d += man * 3.2f + gran * 1.3f + canto * (roto > 0.4f ? 2.6f : -1.6f) - rincon * 2.6f - chor * 2.2f * kC; if (vn(X * 0.5f, Y * 0.5f, Z * 0.5f, sem + 12) > 0.88f) d -= 2.4f; d -= pie * 2.4f; break;
      case TEJA: { float a = floorf((X + Y) / 6), b = floorf((Z * 2 + (((int)a) & 1) * 3) / 6), q = h3((int)a, (int)b, 0, sem + 14), fz = (Z * 2 + (((int)a) & 1) * 3) / 6 - b; d += (q - 0.5f) * 7.5f + man * 5 + gran * 1.2f; if (q > 0.965f) d -= 8; if (fz < 0.3f) d += 1.6f; else if (fz > 0.8f) d -= 1.2f; if (h3((int)a, (int)b, 1, sem) > 0.93f) d += fz < 0.5f ? -4 : 2.4f; d -= rincon * 3; d += canto * 1.6f; break; }
      case PIZARRA: { float a = floorf((X - Y) / 7), b = floorf(Z * 2 / 5), q = h3((int)a, (int)b, 0, sem + 14), fz = Z * 2 / 5 - b; d += (q - 0.5f) * 6.4f + man * 4.6f + gran * 1.1f; if (q > 0.97f) d -= 7; if (fz < 0.3f) d += 1.8f; if (h3((int)a, (int)b, 1, sem) > 0.94f) d += fz < 0.55f ? -4 : 2.2f; d -= rincon * 3; d += canto * 1.8f; break; }
      case PAJA: d += man * 6 + man2 * 3.6f + gran * 1.8f - rincon * 2.6f; if (vn(X * 0.16f, Y * 0.16f, Z * 0.05f, sem + 15) > 0.74f) d -= 3.2f; break;
      case REVOQUE: { d += man * 4.4f + man2 * 2.4f + gran * 1.0f - chor * 3.6f * kC - ss(26, 0, Z + 10 * (roto - 0.5f)) * 3.4f - rincon * 2.6f + canto * 1.6f; if (cae[i] && NZ < 0.5f) { bool arriba = y > 1 && rel[i - W] && mat[i - W] >= 0 && clase[mat[i - W]] == REVOQUE && !cae[i - W]; if (extra[2] >= 0) { pone = extra[2]; float fila = floorf(Z / 4), jz = Z / 4 - fila, u = U + (((int)fila) & 1) * 4, ju = u / 8 - floorf(u / 8); base = lv / nl * 0.86f + (h3((int)floorf(u / 8), (int)fila, 0, sem + 21) - 0.5f) * 0.18f - (jz < 0.26f || ju < 0.13f ? 0.2f : 0) - (arriba ? 0.24f : 0); } else d -= 4; } else { bool abajo = y < H - 1 && rel[i + W] && cae[i + W]; bool enc = y > 0 && rel[i - W] && cae[i - W]; if (enc) d += 2.6f; if (abajo) d -= 0.6f; if (gr[i] < 0.6f) d -= 4.6f; else if (y > 0 && rel[i - W] && gr[i - W] < 0.6f) d += 1.4f; } break; }
      case METAL: { d += man * 3 + gran * 0.9f + canto * 3.4f - rincon * 3; float ox = fbm(X * 0.12f, Y * 0.12f, Z * 0.12f, sem + 23, 3) + 0.12f * rincon + 0.08f * chor; if (extra[3] >= 0 && ox > 0.655f && canto < 0.5f) { pone = extra[3]; base = lv / nl * 0.8f + 0.05f + gran * 0.12f; } break; }
      case ORO: d += man * 2.4f + canto * 2.6f - rincon * 3 - (man2 > 0.16f ? 1.6f : 0); break;
      case TIERRA: { d += man * 4 + man2 * 3 + gran * 1.9f - rincon * 2; float id = 0, b = borde(X * 0.13f, Y * 0.13f, Z * 0.13f, sem + 24, &id); if (id > 0.82f && b > 0.14f) d += b > 0.3f ? 2.8f : 1.2f; else if (id > 0.82f && b > 0.06f) d -= 1.6f; break; }
      case HOJA: { float b0 = vn(X * 0.47f, Y * 0.47f, Z * 0.47f, sem + 28), b1 = vn(X * 0.47f - 0.42f, Y * 0.47f + 0.12f, Z * 0.47f + 0.42f, sem + 28), g0 = fbm(X * 0.17f, Y * 0.17f, Z * 0.17f, sem + 29, 2) - 0.5f; d += man * 3 + g0 * 7 + (b0 - b1) * 11 + gran * 1.6f - rincon * 1.8f - (1 - ss(-0.2f, 0.6f, NZ)) * 1.6f; if (b0 < 0.26f) d -= 2.6f; break; }
      case NIEVE: d += man * 2.2f + man2 * 1.3f + gran * 0.5f - rincon * 1.4f; if (h3((int)X, (int)Y, (int)Z, sem + 25) > 0.988f) d += 3; break;
      case TELA: d += man * 3.4f + gran * 0.7f - rincon * 2 + canto * 1.2f - pie * 1.6f; if (fbm(X * 0.1f, Y * 0.1f, Z * 0.1f, sem + 26, 2) > 0.7f) d -= 2.2f; break;
      case HUESO: d += man * 3 + gran * 1.1f + canto * 1.6f - rincon * 3; if (vn(X * 0.4f, Y * 0.4f, Z * 0.4f, sem + 27) > 0.84f) d -= 2.4f; break;
    }
    if (c == HOJA && fil > 0.3f && h3(x >> 1, y >> 1, 3, sem + 51) > 0.55f) { bool solo = false; for (int k = 0; k < 4; k++) { int u = x + VX[k], v = y + VY[k]; if (u < 0 || v < 0 || u >= W || v >= H || rgba[(v * W + u) * 4 + 3] < 12) solo = true; } if (solo) { out[i * 4 + 3] = 0; continue; } }
    d -= ao * 3.6f; if (fil > 0 && NZ > 0.25f) d += fil * 1.3f * roto * kD;
    // ---- lo que se le junta encima: musgo (o algas al pie), polvo de la tierra de ahí, mugre
    bool puede = c == PIEDRA || c == LADRILLO || c == REVOQUE || c == TEJA || c == PIZARRA || c == PAJA || c == MADERA || c == HUESO;
    if (puede && pone < 0) {
      float hum = fbm(X * 0.05f, Y * 0.05f, Z * 0.05f, sem + 41, 3), det = fbm(X * 0.24f, Y * 0.24f, Z * 0.24f, sem + 42, 2);
      float M = ss(0.3f, 0.85f, NZ) * 0.30f + rincon * 0.16f + ao * 0.12f + pie * 0.17f + chor * 0.10f + (hum - 0.5f) * 1.25f + (det - 0.5f) * 0.62f, corte = 0.62f - 0.42f * kM; if (c == MADERA || c == HUESO) corte += 0.12f; if (c == TEJA || c == PIZARRA) corte += 0.085f; if (c == PAJA) corte += 0.11f;
      if (kM > 0.01f && extra[0] >= 0 && M > corte) { pone = extra[0]; float bul = vn(X * 0.42f, Y * 0.42f, Z * 0.42f, sem + 43), som = vn(X * 0.42f + 0.35f, Y * 0.42f + 0.35f, Z * 0.42f + 0.25f, sem + 43); base = lv / nl * 0.72f + 0.12f + (bul - som) * 0.55f + (det - 0.5f) * 0.3f + std::min(0.14f, (M - corte) * 0.7f) - 0.05f * ao; }
      else { float P = ss(0.45f, 0.9f, NZ) * seco * (0.5f + 0.6f * ao + 0.4f * rincon) + pie * kMug * 0.72f + rincon * 0.2f * kMug + (det - 0.5f) * 0.6f + (hum - 0.5f) * 0.7f; if (extra[1] >= 0 && P > 0.52f) { pone = extra[1]; base = lv / nl * 0.86f + 0.03f + gran * 0.08f + (det - 0.5f) * 0.1f; } }
      if (alg > 0 && Z < 26 * alg + 16 * (hum - 0.5f) && NZ < 0.8f && extra[0] >= 0 && det > 0.36f) { pone = extra[0]; base = lv / nl * 0.66f + 0.04f + gran * 0.12f; }
      if (esc > 0 && NZ > 0.6f && (hum - 0.5f) * 1.1f + (det - 0.5f) * 0.9f + ss(0.6f, 0.95f, NZ) * 0.3f + (gran) * 0.16f > 0.44f - 0.4f * esc && extra[4] >= 0) { pone = extra[4]; base = 0.5f + (lv / nl - 0.5f) * 0.5f + NZ * 0.22f + gran * 0.06f; }
    }
    float bay = 0.5f + (BAY[(y & 3) * 4 + (x & 3)] / 16.f - 0.47f) * 0.46f; int mm = m, L;
    if (pone >= 0) { mm = pone; int n2 = nlev[mm]; L = (int)floorf(std::min(0.999f, std::max(0.f, base + (d - ao) * 0.012f)) * (n2 - 1) + bay); L = std::min(n2 - 1, std::max(0, L)); }
    else { float q = d * esca * fuerza; L = (int)floorf(lv + q + bay); int mi = lv > 1.5f * esca ? 1 : 0; L = std::min(nl - 1, std::max(mi, L)); }
    const u8 *t = tabla + (mm * 64 + L) * 3; out[i * 4] = t[0]; out[i * 4 + 1] = t[1]; out[i * 4 + 2] = t[2]; }
}
}
