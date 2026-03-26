// Auth Types - PublicApi.DTO.v1.Identity

export interface Login {
  email: string;
  password: string;
}

export interface Register {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

export interface JwtResponse {
  token: string;
  refreshToken: string;
  firstName: string;
  lastName: string;
  email?: string;
}

export interface RefreshTokenModel {
  jwt: string;
  refreshToken: string;
}
