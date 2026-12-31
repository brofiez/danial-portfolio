/**
 * Strictly locked palette constants (Bordo #6C151E, Green #0F3D3A, Cream #F5DABF)
 * and the classic 4x4 Bayer ordered dithering matrix shared across canvas engines.
 */
export const PAL = {
  cream: [245, 218, 191],       // #F5DABF
  creamBright: [251, 241, 230], // #FBF1E6
  green: [15, 61, 58],          // #0F3D3A
  greenDeep: [9, 38, 36],       // #092624
  bordo: [108, 21, 30],         // #6C151E
  bordoDeep: [74, 13, 20],      // #4A0D14
  bordoLit: [154, 42, 54],      // Warm Bordo highlight for dark canvases
};

// 4x4 Bayer ordered dithering matrix (values 0..15, divided by 16 at sample time)
export const BAYER4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

// 4-stop Bayer ramp for the 3D polyhedron: Deep Green -> Green -> Bordo -> Cream
export const POLY_RAMP = [PAL.greenDeep, PAL.green, PAL.bordo, PAL.cream];
