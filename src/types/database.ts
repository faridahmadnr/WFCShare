export type UserRole = "user" | "admin";
export type CafeStatus = "pending" | "approved" | "rejected";

export type WifiLevel = 1 | 2 | 3;
export type OutletLevel = 1 | 2;
export type NoiseLevel = 1 | 2 | 3;
export type PriceLevel = 1 | 2 | 3;

export type ProfileRow = {
  id: string;
  display_name: string;
  role: UserRole;
  created_at: string;
};

export type CafeRow = {
  id: string;
  name: string;
  address_short: string;
  lat: number;
  lng: number;
  google_place_key: string;
  maps_url: string;
  status: CafeStatus;
  rejection_reason: string | null;
  submitted_by: string;
  last_confirmed_at: string;
  created_at: string;
};

export type ReportRow = {
  id: string;
  cafe_id: string;
  user_id: string;
  wifi_level: WifiLevel;
  outlet_level: OutletLevel;
  noise_level: NoiseLevel;
  price_level: PriceLevel;
  created_at: string;
};

export type CafeSpecRow = {
  id: string;
  name: string;
  address_short: string;
  lat: number;
  lng: number;
  google_place_key: string;
  maps_url: string;
  status: CafeStatus;
  rejection_reason: string | null;
  submitted_by: string;
  last_confirmed_at: string;
  created_at: string;
  report_count: number;
  wifi_level: WifiLevel | null;
  outlet_level: OutletLevel | null;
  noise_level: NoiseLevel | null;
  price_level: PriceLevel | null;
};

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: ProfileRow;
        Insert: {
          id: string;
          display_name?: string;
          role?: UserRole;
          created_at?: string;
        };
        Update: {
          id?: string;
          display_name?: string;
          role?: UserRole;
          created_at?: string;
        };
        Relationships: [];
      };
      cafes: {
        Row: CafeRow;
        Insert: {
          id?: string;
          name: string;
          address_short: string;
          lat: number;
          lng: number;
          google_place_key: string;
          maps_url: string;
          status?: CafeStatus;
          rejection_reason?: string | null;
          submitted_by: string;
          last_confirmed_at?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          address_short?: string;
          lat?: number;
          lng?: number;
          google_place_key?: string;
          maps_url?: string;
          status?: CafeStatus;
          rejection_reason?: string | null;
          submitted_by?: string;
          last_confirmed_at?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "cafes_submitted_by_fkey";
            columns: ["submitted_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      reports: {
        Row: ReportRow;
        Insert: {
          id?: string;
          cafe_id: string;
          user_id: string;
          wifi_level: WifiLevel;
          outlet_level: OutletLevel;
          noise_level: NoiseLevel;
          price_level: PriceLevel;
          created_at?: string;
        };
        Update: {
          id?: string;
          cafe_id?: string;
          user_id?: string;
          wifi_level?: WifiLevel;
          outlet_level?: OutletLevel;
          noise_level?: NoiseLevel;
          price_level?: PriceLevel;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "reports_cafe_id_fkey";
            columns: ["cafe_id"];
            isOneToOne: false;
            referencedRelation: "cafes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reports_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      cafe_specs: {
        Row: CafeSpecRow;
        Relationships: [];
      };
    };
    Functions: {
      check_cafe_duplicate: {
        Args: {
          p_place_key: string;
        };
        Returns: {
          is_duplicate: boolean;
          existing_status: CafeStatus;
          existing_name: string | null;
        }[];
      };
      is_admin: {
        Args: Record<string, never>;
        Returns: boolean;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
