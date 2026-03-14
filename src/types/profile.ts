export interface Profile {
  id: string;
  name: string;
  provider: string;
  model: string;
  api_key_ref?: string;
  endpoint?: string;
}
