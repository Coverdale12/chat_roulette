export interface User{
  id: number;
  username: string;
  email: string | "";
  date_joined: string;
  gender?: string;
  profile: Profile;
}

export interface Profile {
  is_blocked: boolean
}