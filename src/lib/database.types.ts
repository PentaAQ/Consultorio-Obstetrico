export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      citas: {
        Row: {
          created_at: string
          embarazo_id: string | null
          estado: Database["public"]["Enums"]["estado_cita"]
          id: string
          inicio: string
          motivo: string
          notas: string | null
          paciente_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          embarazo_id?: string | null
          estado?: Database["public"]["Enums"]["estado_cita"]
          id?: string
          inicio: string
          motivo: string
          notas?: string | null
          paciente_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          embarazo_id?: string | null
          estado?: Database["public"]["Enums"]["estado_cita"]
          id?: string
          inicio?: string
          motivo?: string
          notas?: string | null
          paciente_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "citas_embarazo_id_fkey"
            columns: ["embarazo_id"]
            isOneToOne: false
            referencedRelation: "embarazos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "citas_embarazo_id_fkey"
            columns: ["embarazo_id"]
            isOneToOne: false
            referencedRelation: "v_gestantes"
            referencedColumns: ["embarazo_id"]
          },
          {
            foreignKeyName: "citas_paciente_id_fkey"
            columns: ["paciente_id"]
            isOneToOne: false
            referencedRelation: "pacientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "citas_paciente_id_fkey"
            columns: ["paciente_id"]
            isOneToOne: false
            referencedRelation: "v_gestantes"
            referencedColumns: ["paciente_id"]
          },
        ]
      }
      embarazos: {
        Row: {
          created_at: string
          estado: Database["public"]["Enums"]["estado_embarazo"]
          fecha_parto: string | null
          fpp_ecografica: string | null
          fur: string
          id: string
          paciente_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          estado?: Database["public"]["Enums"]["estado_embarazo"]
          fecha_parto?: string | null
          fpp_ecografica?: string | null
          fur: string
          id?: string
          paciente_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          estado?: Database["public"]["Enums"]["estado_embarazo"]
          fecha_parto?: string | null
          fpp_ecografica?: string | null
          fur?: string
          id?: string
          paciente_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "embarazos_paciente_id_fkey"
            columns: ["paciente_id"]
            isOneToOne: false
            referencedRelation: "pacientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "embarazos_paciente_id_fkey"
            columns: ["paciente_id"]
            isOneToOne: false
            referencedRelation: "v_gestantes"
            referencedColumns: ["paciente_id"]
          },
        ]
      }
      examenes: {
        Row: {
          created_at: string
          embarazo_id: string | null
          estado: Database["public"]["Enums"]["estado_examen"]
          id: string
          nombre: string
          paciente_id: string
          resultado: string | null
          solicitado_el: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          embarazo_id?: string | null
          estado?: Database["public"]["Enums"]["estado_examen"]
          id?: string
          nombre: string
          paciente_id: string
          resultado?: string | null
          solicitado_el?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          embarazo_id?: string | null
          estado?: Database["public"]["Enums"]["estado_examen"]
          id?: string
          nombre?: string
          paciente_id?: string
          resultado?: string | null
          solicitado_el?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "examenes_embarazo_id_fkey"
            columns: ["embarazo_id"]
            isOneToOne: false
            referencedRelation: "embarazos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "examenes_embarazo_id_fkey"
            columns: ["embarazo_id"]
            isOneToOne: false
            referencedRelation: "v_gestantes"
            referencedColumns: ["embarazo_id"]
          },
          {
            foreignKeyName: "examenes_paciente_id_fkey"
            columns: ["paciente_id"]
            isOneToOne: false
            referencedRelation: "pacientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "examenes_paciente_id_fkey"
            columns: ["paciente_id"]
            isOneToOne: false
            referencedRelation: "v_gestantes"
            referencedColumns: ["paciente_id"]
          },
        ]
      }
      pacientes: {
        Row: {
          apellidos: string
          busqueda: string | null
          created_at: string
          dni: string
          fecha_nacimiento: string | null
          id: string
          nombres: string
          telefono: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          apellidos: string
          busqueda?: never
          created_at?: string
          dni: string
          fecha_nacimiento?: string | null
          id?: string
          nombres: string
          telefono?: string | null
          updated_at?: string
        }
        Update: {
          apellidos?: string
          busqueda?: never
          created_at?: string
          dni?: string
          fecha_nacimiento?: string | null
          id?: string
          nombres?: string
          telefono?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      recordatorios: {
        Row: {
          created_at: string
          id: string
          paciente_id: string
          para_fecha: string
          resuelto: boolean
          texto: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          paciente_id: string
          para_fecha?: string
          resuelto?: boolean
          texto: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          paciente_id?: string
          para_fecha?: string
          resuelto?: boolean
          texto?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "recordatorios_paciente_id_fkey"
            columns: ["paciente_id"]
            isOneToOne: false
            referencedRelation: "pacientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recordatorios_paciente_id_fkey"
            columns: ["paciente_id"]
            isOneToOne: false
            referencedRelation: "v_gestantes"
            referencedColumns: ["paciente_id"]
          },
        ]
      }
    }
    Views: {
      v_agenda: {
        Row: {
          apellidos: string | null
          embarazo_id: string | null
          estado: Database["public"]["Enums"]["estado_cita"] | null
          estado_embarazo: Database["public"]["Enums"]["estado_embarazo"] | null
          fur: string | null
          id: string | null
          inicio: string | null
          motivo: string | null
          nombres: string | null
          notas: string | null
          paciente_id: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "citas_embarazo_id_fkey"
            columns: ["embarazo_id"]
            isOneToOne: false
            referencedRelation: "embarazos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "citas_embarazo_id_fkey"
            columns: ["embarazo_id"]
            isOneToOne: false
            referencedRelation: "v_gestantes"
            referencedColumns: ["embarazo_id"]
          },
          {
            foreignKeyName: "citas_paciente_id_fkey"
            columns: ["paciente_id"]
            isOneToOne: false
            referencedRelation: "pacientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "citas_paciente_id_fkey"
            columns: ["paciente_id"]
            isOneToOne: false
            referencedRelation: "v_gestantes"
            referencedColumns: ["paciente_id"]
          },
        ]
      }
      v_gestantes: {
        Row: {
          apellidos: string | null
          dias_gestacion: number | null
          embarazo_id: string | null
          fpp: string | null
          fur: string | null
          nombres: string | null
          paciente_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      es_personal: { Args: Record<PropertyKey, never>; Returns: boolean }
      f_unaccent: { Args: { texto: string }; Returns: string }
      hoy_lima: { Args: Record<PropertyKey, never>; Returns: string }
    }
    Enums: {
      estado_cita:
        | "pendiente"
        | "en_espera"
        | "en_consulta"
        | "atendida"
        | "cancelada"
      estado_embarazo: "en_curso" | "posparto" | "cerrado"
      estado_examen: "pendiente" | "recibido"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      estado_cita: [
        "pendiente",
        "en_espera",
        "en_consulta",
        "atendida",
        "cancelada",
      ],
      estado_embarazo: ["en_curso", "posparto", "cerrado"],
      estado_examen: ["pendiente", "recibido"],
    },
  },
} as const
