declare module 'satellite.js' {
  export interface SatRec {
    [key: string]: any;
  }

  export interface EciVec3<T = number> {
    x: T;
    y: T;
    z: T;
  }

  export interface PositionAndVelocity {
    position: EciVec3 | boolean;
    velocity: EciVec3 | boolean;
  }

  export interface GeodeticLocation {
    longitude: number;
    latitude: number;
    height: number;
  }

  export function twoline2satrec(longstr1: string, longstr2: string): SatRec;
  export function propagate(satrec: SatRec, date: Date): PositionAndVelocity;
  export function gstime(date: Date): number;
  export function eciToGeodetic(eci: EciVec3, gmst: number): GeodeticLocation;
  export function degreesLat(radians: number): number;
  export function degreesLong(radians: number): number;
}
