export interface StructureData {
  voen: string,
  structureName: string,
  position: string,
  hasStamp: boolean,
  legal: boolean,
  legalRepresentative?: boolean,
}

export interface Certificate {
  structureData: StructureData,
  serialNumber: string,
}

export interface UserData {
  pin: string,
  serial?: string,
  name: string,
  surname: string,
  patronymic: string,
  citizenship: string,
}

export interface LoginDetail {
  phoneNumber: string,
  userId: string,
}

export interface CurrentUser {
  sub: string,
  email_verified: boolean,
  name: string,
  preferred_username: string,
  given_name: string,
  family_name: string,
  email?: string,
  roles: string[],
  fullName?: string,
  patronymic?: string,
  loginType?: string,
  certificate?: Certificate,
  user?: UserData,
  loginDetail?: LoginDetail,
}

export interface LoginOptions {
  redirectUri?: string,
}
