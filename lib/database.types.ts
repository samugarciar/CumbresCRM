export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  crm: {
    Tables: {
      actividades: {
        Row: {
          cita_id: string | null
          contacto_id: string | null
          creado_por: string | null
          created_at: string
          cuerpo: string | null
          id: number
          inmobiliaria_id: string
          inmueble_id: string | null
          metadata: Json
          ocurrido_at: string
          origen: string
          tipo: string
          wa_phone_number_id: string | null
        }
        Insert: {
          cita_id?: string | null
          contacto_id?: string | null
          creado_por?: string | null
          created_at?: string
          cuerpo?: string | null
          id?: never
          inmobiliaria_id: string
          inmueble_id?: string | null
          metadata?: Json
          ocurrido_at?: string
          origen?: string
          tipo: string
          wa_phone_number_id?: string | null
        }
        Update: {
          cita_id?: string | null
          contacto_id?: string | null
          creado_por?: string | null
          created_at?: string
          cuerpo?: string | null
          id?: never
          inmobiliaria_id?: string
          inmueble_id?: string | null
          metadata?: Json
          ocurrido_at?: string
          origen?: string
          tipo?: string
          wa_phone_number_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "actividades_cita_id_fkey"
            columns: ["cita_id"]
            isOneToOne: false
            referencedRelation: "v_citas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "actividades_contacto_id_fkey"
            columns: ["contacto_id"]
            isOneToOne: false
            referencedRelation: "contactos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "actividades_creado_por_fkey"
            columns: ["creado_por"]
            isOneToOne: false
            referencedRelation: "v_asesores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "actividades_inmueble_id_fkey"
            columns: ["inmueble_id"]
            isOneToOne: false
            referencedRelation: "v_inmuebles"
            referencedColumns: ["id"]
          },
        ]
      }
      catalogo: {
        Row: {
          disponible_desde: string | null
          estado: string
          inmobiliaria_id: string
          inmueble_id: string
          visto_at: string
        }
        Insert: {
          disponible_desde?: string | null
          estado: string
          inmobiliaria_id: string
          inmueble_id: string
          visto_at?: string
        }
        Update: {
          disponible_desde?: string | null
          estado?: string
          inmobiliaria_id?: string
          inmueble_id?: string
          visto_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "catalogo_inmueble_id_fkey"
            columns: ["inmueble_id"]
            isOneToOne: true
            referencedRelation: "v_inmuebles"
            referencedColumns: ["id"]
          },
        ]
      }
      contactos: {
        Row: {
          asesor_id: string | null
          bot_activo: boolean
          bot_caduca: boolean
          bot_cambiado_at: string | null
          bot_cambiado_por: string | null
          bot_motivo: string | null
          consentimiento: boolean
          consentimiento_at: string | null
          consentimiento_canal: string | null
          created_at: string
          deleted_at: string | null
          email: string | null
          external_ids: Json
          id: string
          inmobiliaria_id: string
          merged_into_id: string | null
          nombre: string | null
          notas: string | null
          opt_out: boolean
          opt_out_at: string | null
          opt_out_motivo: string | null
          origen: string | null
          telefono_crudo: string | null
          telefono_e164: string | null
          tipo: string
          ultima_actividad_at: string | null
          updated_at: string
          utm: Json
        }
        Insert: {
          asesor_id?: string | null
          bot_activo?: boolean
          bot_caduca?: boolean
          bot_cambiado_at?: string | null
          bot_cambiado_por?: string | null
          bot_motivo?: string | null
          consentimiento?: boolean
          consentimiento_at?: string | null
          consentimiento_canal?: string | null
          created_at?: string
          deleted_at?: string | null
          email?: string | null
          external_ids?: Json
          id?: string
          inmobiliaria_id: string
          merged_into_id?: string | null
          nombre?: string | null
          notas?: string | null
          opt_out?: boolean
          opt_out_at?: string | null
          opt_out_motivo?: string | null
          origen?: string | null
          telefono_crudo?: string | null
          telefono_e164?: string | null
          tipo?: string
          ultima_actividad_at?: string | null
          updated_at?: string
          utm?: Json
        }
        Update: {
          asesor_id?: string | null
          bot_activo?: boolean
          bot_caduca?: boolean
          bot_cambiado_at?: string | null
          bot_cambiado_por?: string | null
          bot_motivo?: string | null
          consentimiento?: boolean
          consentimiento_at?: string | null
          consentimiento_canal?: string | null
          created_at?: string
          deleted_at?: string | null
          email?: string | null
          external_ids?: Json
          id?: string
          inmobiliaria_id?: string
          merged_into_id?: string | null
          nombre?: string | null
          notas?: string | null
          opt_out?: boolean
          opt_out_at?: string | null
          opt_out_motivo?: string | null
          origen?: string | null
          telefono_crudo?: string | null
          telefono_e164?: string | null
          tipo?: string
          ultima_actividad_at?: string | null
          updated_at?: string
          utm?: Json
        }
        Relationships: [
          {
            foreignKeyName: "contactos_asesor_id_fkey"
            columns: ["asesor_id"]
            isOneToOne: false
            referencedRelation: "v_asesores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contactos_bot_cambiado_por_fkey"
            columns: ["bot_cambiado_por"]
            isOneToOne: false
            referencedRelation: "v_asesores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contactos_merged_into_id_fkey"
            columns: ["merged_into_id"]
            isOneToOne: false
            referencedRelation: "contactos"
            referencedColumns: ["id"]
          },
        ]
      }
      contactos_importados: {
        Row: {
          contacto_id: string | null
          id: string
          inmobiliaria_id: string
          linea_id: string
          meta_at: string | null
          nombre: string | null
          nombre_corto: string | null
          promovido_at: string | null
          promovido_como: string | null
          promovido_por: string | null
          recibido_at: string
          telefono_crudo: string
          telefono_e164: string | null
        }
        Insert: {
          contacto_id?: string | null
          id?: string
          inmobiliaria_id: string
          linea_id: string
          meta_at?: string | null
          nombre?: string | null
          nombre_corto?: string | null
          promovido_at?: string | null
          promovido_como?: string | null
          promovido_por?: string | null
          recibido_at?: string
          telefono_crudo: string
          telefono_e164?: string | null
        }
        Update: {
          contacto_id?: string | null
          id?: string
          inmobiliaria_id?: string
          linea_id?: string
          meta_at?: string | null
          nombre?: string | null
          nombre_corto?: string | null
          promovido_at?: string | null
          promovido_como?: string | null
          promovido_por?: string | null
          recibido_at?: string
          telefono_crudo?: string
          telefono_e164?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "contactos_importados_contacto_id_fkey"
            columns: ["contacto_id"]
            isOneToOne: false
            referencedRelation: "contactos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contactos_importados_linea_id_fkey"
            columns: ["linea_id"]
            isOneToOne: false
            referencedRelation: "lineas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contactos_importados_promovido_por_fkey"
            columns: ["promovido_por"]
            isOneToOne: false
            referencedRelation: "v_asesores"
            referencedColumns: ["id"]
          },
        ]
      }
      embudos: {
        Row: {
          activo: boolean
          bot_atiende: boolean
          codigo: string
          etiqueta: string
          lineal: boolean
          orden: number
          usa_linea_de: string | null
        }
        Insert: {
          activo?: boolean
          bot_atiende?: boolean
          codigo: string
          etiqueta: string
          lineal?: boolean
          orden: number
          usa_linea_de?: string | null
        }
        Update: {
          activo?: boolean
          bot_atiende?: boolean
          codigo?: string
          etiqueta?: string
          lineal?: boolean
          orden?: number
          usa_linea_de?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "embudos_usa_linea_de_fkey"
            columns: ["usa_linea_de"]
            isOneToOne: false
            referencedRelation: "embudos"
            referencedColumns: ["codigo"]
          },
        ]
      }
      envios: {
        Row: {
          canal: string | null
          contacto_id: string
          created_at: string
          cuerpo: string
          entregado_at: string | null
          enviado_at: string | null
          enviado_por: string | null
          envio_masivo_id: string | null
          error: string | null
          error_codigo: number | null
          estado: string
          fallido_at: string | null
          id: string
          inmobiliaria_id: string
          inmueble_id: string | null
          leido_at: string | null
          plantilla_id: string | null
          solicitud_http: number | null
          tomado_at: string | null
          variables: Json | null
          visto_at: string | null
          wa_message_id: string | null
          wa_phone_number_id: string | null
        }
        Insert: {
          canal?: string | null
          contacto_id: string
          created_at?: string
          cuerpo: string
          entregado_at?: string | null
          enviado_at?: string | null
          enviado_por?: string | null
          envio_masivo_id?: string | null
          error?: string | null
          error_codigo?: number | null
          estado?: string
          fallido_at?: string | null
          id?: string
          inmobiliaria_id: string
          inmueble_id?: string | null
          leido_at?: string | null
          plantilla_id?: string | null
          solicitud_http?: number | null
          tomado_at?: string | null
          variables?: Json | null
          visto_at?: string | null
          wa_message_id?: string | null
          wa_phone_number_id?: string | null
        }
        Update: {
          canal?: string | null
          contacto_id?: string
          created_at?: string
          cuerpo?: string
          entregado_at?: string | null
          enviado_at?: string | null
          enviado_por?: string | null
          envio_masivo_id?: string | null
          error?: string | null
          error_codigo?: number | null
          estado?: string
          fallido_at?: string | null
          id?: string
          inmobiliaria_id?: string
          inmueble_id?: string | null
          leido_at?: string | null
          plantilla_id?: string | null
          solicitud_http?: number | null
          tomado_at?: string | null
          variables?: Json | null
          visto_at?: string | null
          wa_message_id?: string | null
          wa_phone_number_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "envios_contacto_id_fkey"
            columns: ["contacto_id"]
            isOneToOne: false
            referencedRelation: "contactos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "envios_enviado_por_fkey"
            columns: ["enviado_por"]
            isOneToOne: false
            referencedRelation: "v_asesores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "envios_envio_masivo_id_fkey"
            columns: ["envio_masivo_id"]
            isOneToOne: false
            referencedRelation: "envios_masivos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "envios_inmueble_id_fkey"
            columns: ["inmueble_id"]
            isOneToOne: false
            referencedRelation: "v_inmuebles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "envios_plantilla_id_fkey"
            columns: ["plantilla_id"]
            isOneToOne: false
            referencedRelation: "plantillas"
            referencedColumns: ["id"]
          },
        ]
      }
      envios_masivos: {
        Row: {
          abrir_caso: boolean
          archivo_nombre: string | null
          columna_nombre: string | null
          columna_telefono: string
          columnas: string[]
          creado_por: string | null
          created_at: string
          datos_borrados_at: string | null
          estado: string
          frecuencia_dias: number
          horario: Json
          id: string
          inmobiliaria_id: string
          lanzado_at: string | null
          lanzado_por: string | null
          minutos_entre_lotes: number
          nombre: string
          plantilla_id: string
          proximo_lote_at: string | null
          tamano_lote: number
          terminado_at: string | null
          tope_diario: number
          ultimo_aviso: string | null
          updated_at: string
          variables: Json
          wa_phone_number_id: string
        }
        Insert: {
          abrir_caso?: boolean
          archivo_nombre?: string | null
          columna_nombre?: string | null
          columna_telefono: string
          columnas: string[]
          creado_por?: string | null
          created_at?: string
          datos_borrados_at?: string | null
          estado?: string
          frecuencia_dias?: number
          horario?: Json
          id?: string
          inmobiliaria_id: string
          lanzado_at?: string | null
          lanzado_por?: string | null
          minutos_entre_lotes?: number
          nombre: string
          plantilla_id: string
          proximo_lote_at?: string | null
          tamano_lote?: number
          terminado_at?: string | null
          tope_diario?: number
          ultimo_aviso?: string | null
          updated_at?: string
          variables?: Json
          wa_phone_number_id: string
        }
        Update: {
          abrir_caso?: boolean
          archivo_nombre?: string | null
          columna_nombre?: string | null
          columna_telefono?: string
          columnas?: string[]
          creado_por?: string | null
          created_at?: string
          datos_borrados_at?: string | null
          estado?: string
          frecuencia_dias?: number
          horario?: Json
          id?: string
          inmobiliaria_id?: string
          lanzado_at?: string | null
          lanzado_por?: string | null
          minutos_entre_lotes?: number
          nombre?: string
          plantilla_id?: string
          proximo_lote_at?: string | null
          tamano_lote?: number
          terminado_at?: string | null
          tope_diario?: number
          ultimo_aviso?: string | null
          updated_at?: string
          variables?: Json
          wa_phone_number_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "envios_masivos_creado_por_fkey"
            columns: ["creado_por"]
            isOneToOne: false
            referencedRelation: "v_asesores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "envios_masivos_lanzado_por_fkey"
            columns: ["lanzado_por"]
            isOneToOne: false
            referencedRelation: "v_asesores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "envios_masivos_plantilla_id_fkey"
            columns: ["plantilla_id"]
            isOneToOne: false
            referencedRelation: "plantillas"
            referencedColumns: ["id"]
          },
        ]
      }
      envios_masivos_destinatarios: {
        Row: {
          contacto_id: string | null
          created_at: string
          cuerpo: string | null
          datos: Json | null
          detalle: string | null
          envio_id: string | null
          envio_masivo_id: string
          estado: string
          fila: number
          gestion_nota: string | null
          gestionado_at: string | null
          gestionado_por: string | null
          id: string
          inmobiliaria_id: string
          motivo: string | null
          nombre: string | null
          telefono_crudo: string | null
          telefono_e164: string | null
          valores: Json
        }
        Insert: {
          contacto_id?: string | null
          created_at?: string
          cuerpo?: string | null
          datos?: Json | null
          detalle?: string | null
          envio_id?: string | null
          envio_masivo_id: string
          estado?: string
          fila: number
          gestion_nota?: string | null
          gestionado_at?: string | null
          gestionado_por?: string | null
          id?: string
          inmobiliaria_id: string
          motivo?: string | null
          nombre?: string | null
          telefono_crudo?: string | null
          telefono_e164?: string | null
          valores?: Json
        }
        Update: {
          contacto_id?: string | null
          created_at?: string
          cuerpo?: string | null
          datos?: Json | null
          detalle?: string | null
          envio_id?: string | null
          envio_masivo_id?: string
          estado?: string
          fila?: number
          gestion_nota?: string | null
          gestionado_at?: string | null
          gestionado_por?: string | null
          id?: string
          inmobiliaria_id?: string
          motivo?: string | null
          nombre?: string | null
          telefono_crudo?: string | null
          telefono_e164?: string | null
          valores?: Json
        }
        Relationships: [
          {
            foreignKeyName: "envios_masivos_destinatarios_contacto_id_fkey"
            columns: ["contacto_id"]
            isOneToOne: false
            referencedRelation: "contactos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "envios_masivos_destinatarios_envio_id_fkey"
            columns: ["envio_id"]
            isOneToOne: false
            referencedRelation: "envios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "envios_masivos_destinatarios_envio_masivo_id_fkey"
            columns: ["envio_masivo_id"]
            isOneToOne: false
            referencedRelation: "envios_masivos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "envios_masivos_destinatarios_gestionado_por_fkey"
            columns: ["gestionado_por"]
            isOneToOne: false
            referencedRelation: "v_asesores"
            referencedColumns: ["id"]
          },
        ]
      }
      etapas: {
        Row: {
          automatica: boolean
          codigo: string
          dias_pudricion: number | null
          embudo: string
          etiqueta: string
          orden: number
        }
        Insert: {
          automatica?: boolean
          codigo: string
          dias_pudricion?: number | null
          embudo?: string
          etiqueta: string
          orden: number
        }
        Update: {
          automatica?: boolean
          codigo?: string
          dias_pudricion?: number | null
          embudo?: string
          etiqueta?: string
          orden?: number
        }
        Relationships: [
          {
            foreignKeyName: "etapas_embudo_fkey"
            columns: ["embudo"]
            isOneToOne: false
            referencedRelation: "embudos"
            referencedColumns: ["codigo"]
          },
        ]
      }
      eventos: {
        Row: {
          created_at: string
          error: string | null
          estado: string
          fila_origen_id: string
          id: number
          inmobiliaria_id: string | null
          intentos: number
          payload: Json
          procesado_at: string | null
          tabla_origen: string
          tipo: string
        }
        Insert: {
          created_at?: string
          error?: string | null
          estado?: string
          fila_origen_id: string
          id?: never
          inmobiliaria_id?: string | null
          intentos?: number
          payload?: Json
          procesado_at?: string | null
          tabla_origen: string
          tipo: string
        }
        Update: {
          created_at?: string
          error?: string | null
          estado?: string
          fila_origen_id?: string
          id?: never
          inmobiliaria_id?: string | null
          intentos?: number
          payload?: Json
          procesado_at?: string | null
          tabla_origen?: string
          tipo?: string
        }
        Relationships: []
      }
      festivos: {
        Row: {
          fecha: string
          nombre: string
        }
        Insert: {
          fecha: string
          nombre: string
        }
        Update: {
          fecha?: string
          nombre?: string
        }
        Relationships: []
      }
      frenos_bot: {
        Row: {
          atendido_at: string | null
          bot_activo: boolean
          bot_caduca: boolean
          bot_cambiado_at: string
          bot_cambiado_por: string | null
          bot_motivo: string | null
          conversacion_id: string | null
          created_at: string
          escalado_at: string | null
          inmobiliaria_id: string
          nombre: string | null
          telefono_e164: string
          ultimo_entrante_at: string | null
        }
        Insert: {
          atendido_at?: string | null
          bot_activo?: boolean
          bot_caduca?: boolean
          bot_cambiado_at?: string
          bot_cambiado_por?: string | null
          bot_motivo?: string | null
          conversacion_id?: string | null
          created_at?: string
          escalado_at?: string | null
          inmobiliaria_id: string
          nombre?: string | null
          telefono_e164: string
          ultimo_entrante_at?: string | null
        }
        Update: {
          atendido_at?: string | null
          bot_activo?: boolean
          bot_caduca?: boolean
          bot_cambiado_at?: string
          bot_cambiado_por?: string | null
          bot_motivo?: string | null
          conversacion_id?: string | null
          created_at?: string
          escalado_at?: string | null
          inmobiliaria_id?: string
          nombre?: string | null
          telefono_e164?: string
          ultimo_entrante_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "frenos_bot_bot_cambiado_por_fkey"
            columns: ["bot_cambiado_por"]
            isOneToOne: false
            referencedRelation: "v_asesores"
            referencedColumns: ["id"]
          },
        ]
      }
      identidades: {
        Row: {
          contacto_id: string
          created_at: string
          id: number
          inmobiliaria_id: string
          origen: string | null
          tipo: string
          valor: string
        }
        Insert: {
          contacto_id: string
          created_at?: string
          id?: never
          inmobiliaria_id: string
          origen?: string | null
          tipo: string
          valor: string
        }
        Update: {
          contacto_id?: string
          created_at?: string
          id?: never
          inmobiliaria_id?: string
          origen?: string | null
          tipo?: string
          valor?: string
        }
        Relationships: [
          {
            foreignKeyName: "identidades_contacto_id_fkey"
            columns: ["contacto_id"]
            isOneToOne: false
            referencedRelation: "contactos"
            referencedColumns: ["id"]
          },
        ]
      }
      intentos_incorporacion: {
        Row: {
          embudo: string
          error: Json | null
          error_codigo: string | null
          id: string
          inmobiliaria_id: string
          ocurrido_at: string
          registrado_at: string
          resultado: string
          token_retirado: boolean
          wa_phone_number_id: string | null
          waba_id: string | null
        }
        Insert: {
          embudo: string
          error?: Json | null
          error_codigo?: string | null
          id?: string
          inmobiliaria_id: string
          ocurrido_at?: string
          registrado_at?: string
          resultado: string
          token_retirado?: boolean
          wa_phone_number_id?: string | null
          waba_id?: string | null
        }
        Update: {
          embudo?: string
          error?: Json | null
          error_codigo?: string | null
          id?: string
          inmobiliaria_id?: string
          ocurrido_at?: string
          registrado_at?: string
          resultado?: string
          token_retirado?: boolean
          wa_phone_number_id?: string | null
          waba_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "intentos_incorporacion_embudo_fkey"
            columns: ["embudo"]
            isOneToOne: false
            referencedRelation: "embudos"
            referencedColumns: ["codigo"]
          },
        ]
      }
      lecturas: {
        Row: {
          contacto_id: string
          inmobiliaria_id: string
          usuario_id: string
          visto_hasta: string
        }
        Insert: {
          contacto_id: string
          inmobiliaria_id: string
          usuario_id: string
          visto_hasta?: string
        }
        Update: {
          contacto_id?: string
          inmobiliaria_id?: string
          usuario_id?: string
          visto_hasta?: string
        }
        Relationships: [
          {
            foreignKeyName: "lecturas_contacto_id_fkey"
            columns: ["contacto_id"]
            isOneToOne: false
            referencedRelation: "contactos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lecturas_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "v_asesores"
            referencedColumns: ["id"]
          },
        ]
      }
      lineas: {
        Row: {
          activa: boolean
          conectada_at: string | null
          contactos_request_id: string | null
          contactos_solicitados_at: string | null
          created_at: string
          embudo: string
          historial_completado_at: string | null
          historial_error: string | null
          historial_error_codigo: number | null
          historial_progreso: number | null
          historial_request_id: string | null
          historial_solicitado_at: string | null
          id: string
          inmobiliaria_id: string
          modo: string | null
          nombre: string
          suscripcion_verificada_at: string | null
          telefono_e164: string | null
          token_error: string | null
          token_error_codigo: number | null
          token_invalido_at: string | null
          token_secreto_id: string | null
          updated_at: string
          wa_phone_number_id: string | null
          waba_id: string | null
        }
        Insert: {
          activa?: boolean
          conectada_at?: string | null
          contactos_request_id?: string | null
          contactos_solicitados_at?: string | null
          created_at?: string
          embudo: string
          historial_completado_at?: string | null
          historial_error?: string | null
          historial_error_codigo?: number | null
          historial_progreso?: number | null
          historial_request_id?: string | null
          historial_solicitado_at?: string | null
          id?: string
          inmobiliaria_id: string
          modo?: string | null
          nombre: string
          suscripcion_verificada_at?: string | null
          telefono_e164?: string | null
          token_error?: string | null
          token_error_codigo?: number | null
          token_invalido_at?: string | null
          token_secreto_id?: string | null
          updated_at?: string
          wa_phone_number_id?: string | null
          waba_id?: string | null
        }
        Update: {
          activa?: boolean
          conectada_at?: string | null
          contactos_request_id?: string | null
          contactos_solicitados_at?: string | null
          created_at?: string
          embudo?: string
          historial_completado_at?: string | null
          historial_error?: string | null
          historial_error_codigo?: number | null
          historial_progreso?: number | null
          historial_request_id?: string | null
          historial_solicitado_at?: string | null
          id?: string
          inmobiliaria_id?: string
          modo?: string | null
          nombre?: string
          suscripcion_verificada_at?: string | null
          telefono_e164?: string | null
          token_error?: string | null
          token_error_codigo?: number | null
          token_invalido_at?: string | null
          token_secreto_id?: string | null
          updated_at?: string
          wa_phone_number_id?: string | null
          waba_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lineas_embudo_fkey"
            columns: ["embudo"]
            isOneToOne: false
            referencedRelation: "embudos"
            referencedColumns: ["codigo"]
          },
        ]
      }
      oportunidades: {
        Row: {
          asesor_id: string | null
          cerrada_at: string | null
          cerrada_por: string | null
          contacto_id: string
          created_at: string
          embudo: string
          escalado_at: string | null
          estado: string
          etapa: string
          etapa_at: string
          id: string
          inmobiliaria_id: string
          inmueble_id: string | null
          motivo_perdida: string | null
          updated_at: string
          zona: string | null
        }
        Insert: {
          asesor_id?: string | null
          cerrada_at?: string | null
          cerrada_por?: string | null
          contacto_id: string
          created_at?: string
          embudo?: string
          escalado_at?: string | null
          estado?: string
          etapa?: string
          etapa_at?: string
          id?: string
          inmobiliaria_id: string
          inmueble_id?: string | null
          motivo_perdida?: string | null
          updated_at?: string
          zona?: string | null
        }
        Update: {
          asesor_id?: string | null
          cerrada_at?: string | null
          cerrada_por?: string | null
          contacto_id?: string
          created_at?: string
          embudo?: string
          escalado_at?: string | null
          estado?: string
          etapa?: string
          etapa_at?: string
          id?: string
          inmobiliaria_id?: string
          inmueble_id?: string | null
          motivo_perdida?: string | null
          updated_at?: string
          zona?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "oportunidades_asesor_id_fkey"
            columns: ["asesor_id"]
            isOneToOne: false
            referencedRelation: "v_asesores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "oportunidades_cerrada_por_fkey"
            columns: ["cerrada_por"]
            isOneToOne: false
            referencedRelation: "v_asesores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "oportunidades_contacto_id_fkey"
            columns: ["contacto_id"]
            isOneToOne: false
            referencedRelation: "contactos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "oportunidades_embudo_fkey"
            columns: ["embudo"]
            isOneToOne: false
            referencedRelation: "embudos"
            referencedColumns: ["codigo"]
          },
          {
            foreignKeyName: "oportunidades_etapa_del_embudo"
            columns: ["embudo", "etapa"]
            isOneToOne: false
            referencedRelation: "etapas"
            referencedColumns: ["embudo", "codigo"]
          },
          {
            foreignKeyName: "oportunidades_etapa_fkey"
            columns: ["etapa"]
            isOneToOne: false
            referencedRelation: "etapas"
            referencedColumns: ["codigo"]
          },
          {
            foreignKeyName: "oportunidades_inmueble_id_fkey"
            columns: ["inmueble_id"]
            isOneToOne: false
            referencedRelation: "v_inmuebles"
            referencedColumns: ["id"]
          },
        ]
      }
      plantillas: {
        Row: {
          activa: boolean
          categoria: string
          creada_por: string | null
          created_at: string
          cuerpo: string
          estado_meta: string
          id: string
          idioma: string
          inmobiliaria_id: string
          motivo_rechazo_meta: string | null
          nombre: string
          nombre_meta: string | null
          tipo: string
          updated_at: string
          wa_phone_number_id: string | null
        }
        Insert: {
          activa?: boolean
          categoria?: string
          creada_por?: string | null
          created_at?: string
          cuerpo: string
          estado_meta?: string
          id?: string
          idioma?: string
          inmobiliaria_id: string
          motivo_rechazo_meta?: string | null
          nombre: string
          nombre_meta?: string | null
          tipo?: string
          updated_at?: string
          wa_phone_number_id?: string | null
        }
        Update: {
          activa?: boolean
          categoria?: string
          creada_por?: string | null
          created_at?: string
          cuerpo?: string
          estado_meta?: string
          id?: string
          idioma?: string
          inmobiliaria_id?: string
          motivo_rechazo_meta?: string | null
          nombre?: string
          nombre_meta?: string | null
          tipo?: string
          updated_at?: string
          wa_phone_number_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "plantillas_creada_por_fkey"
            columns: ["creada_por"]
            isOneToOne: false
            referencedRelation: "v_asesores"
            referencedColumns: ["id"]
          },
        ]
      }
      preferencias: {
        Row: {
          inmobiliaria_id: string
          solo_lineas_desde: string | null
          solo_lineas_oficiales: boolean
          updated_at: string
        }
        Insert: {
          inmobiliaria_id: string
          solo_lineas_desde?: string | null
          solo_lineas_oficiales?: boolean
          updated_at?: string
        }
        Update: {
          inmobiliaria_id?: string
          solo_lineas_desde?: string | null
          solo_lineas_oficiales?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      reciclador_config: {
        Row: {
          activo: boolean
          actualizado_por: string | null
          created_at: string
          dias_atras: number
          horario: Json
          horas_silencio: number
          incluir_esperando: boolean
          inmobiliaria_id: string
          linea_id: string
          max_intentos: number
          plantilla_id: string | null
          simulacion: boolean
          tope_diario: number
          ultima_pasada_at: string | null
          ultimo_aviso: string | null
          updated_at: string
        }
        Insert: {
          activo?: boolean
          actualizado_por?: string | null
          created_at?: string
          dias_atras?: number
          horario?: Json
          horas_silencio?: number
          incluir_esperando?: boolean
          inmobiliaria_id: string
          linea_id: string
          max_intentos?: number
          plantilla_id?: string | null
          simulacion?: boolean
          tope_diario?: number
          ultima_pasada_at?: string | null
          ultimo_aviso?: string | null
          updated_at?: string
        }
        Update: {
          activo?: boolean
          actualizado_por?: string | null
          created_at?: string
          dias_atras?: number
          horario?: Json
          horas_silencio?: number
          incluir_esperando?: boolean
          inmobiliaria_id?: string
          linea_id?: string
          max_intentos?: number
          plantilla_id?: string | null
          simulacion?: boolean
          tope_diario?: number
          ultima_pasada_at?: string | null
          ultimo_aviso?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "reciclador_config_linea_id_fkey"
            columns: ["linea_id"]
            isOneToOne: true
            referencedRelation: "lineas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reciclador_config_plantilla_id_fkey"
            columns: ["plantilla_id"]
            isOneToOne: false
            referencedRelation: "plantillas"
            referencedColumns: ["id"]
          },
        ]
      }
      reciclador_intentos: {
        Row: {
          contacto_id: string
          created_at: string
          cuerpo: string
          envio_id: string | null
          id: string
          inmobiliaria_id: string
          linea_id: string
          numero: number
          silencio_desde: string
          simulado: boolean
        }
        Insert: {
          contacto_id: string
          created_at?: string
          cuerpo: string
          envio_id?: string | null
          id?: string
          inmobiliaria_id: string
          linea_id: string
          numero: number
          silencio_desde: string
          simulado: boolean
        }
        Update: {
          contacto_id?: string
          created_at?: string
          cuerpo?: string
          envio_id?: string | null
          id?: string
          inmobiliaria_id?: string
          linea_id?: string
          numero?: number
          silencio_desde?: string
          simulado?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "reciclador_intentos_contacto_id_fkey"
            columns: ["contacto_id"]
            isOneToOne: false
            referencedRelation: "contactos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reciclador_intentos_envio_id_fkey"
            columns: ["envio_id"]
            isOneToOne: false
            referencedRelation: "envios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reciclador_intentos_linea_id_fkey"
            columns: ["linea_id"]
            isOneToOne: false
            referencedRelation: "lineas"
            referencedColumns: ["id"]
          },
        ]
      }
      requerimientos: {
        Row: {
          activo: boolean
          barrios: string[] | null
          ciudad: string | null
          contacto_id: string
          created_at: string
          habitaciones_min: number | null
          id: string
          inmobiliaria_id: string
          notas: string | null
          origen: string
          precio_max: number | null
          tipo_inmueble: string[] | null
          tipo_transaccion: string | null
          updated_at: string
        }
        Insert: {
          activo?: boolean
          barrios?: string[] | null
          ciudad?: string | null
          contacto_id: string
          created_at?: string
          habitaciones_min?: number | null
          id?: string
          inmobiliaria_id: string
          notas?: string | null
          origen?: string
          precio_max?: number | null
          tipo_inmueble?: string[] | null
          tipo_transaccion?: string | null
          updated_at?: string
        }
        Update: {
          activo?: boolean
          barrios?: string[] | null
          ciudad?: string | null
          contacto_id?: string
          created_at?: string
          habitaciones_min?: number | null
          id?: string
          inmobiliaria_id?: string
          notas?: string | null
          origen?: string
          precio_max?: number | null
          tipo_inmueble?: string[] | null
          tipo_transaccion?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "requerimientos_contacto_id_fkey"
            columns: ["contacto_id"]
            isOneToOne: false
            referencedRelation: "contactos"
            referencedColumns: ["id"]
          },
        ]
      }
      tareas: {
        Row: {
          asignado_a: string | null
          completada_at: string | null
          contacto_id: string | null
          creado_por: string | null
          created_at: string
          id: string
          inmobiliaria_id: string
          titulo: string
          vence_at: string
        }
        Insert: {
          asignado_a?: string | null
          completada_at?: string | null
          contacto_id?: string | null
          creado_por?: string | null
          created_at?: string
          id?: string
          inmobiliaria_id: string
          titulo: string
          vence_at: string
        }
        Update: {
          asignado_a?: string | null
          completada_at?: string | null
          contacto_id?: string | null
          creado_por?: string | null
          created_at?: string
          id?: string
          inmobiliaria_id?: string
          titulo?: string
          vence_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tareas_asignado_a_fkey"
            columns: ["asignado_a"]
            isOneToOne: false
            referencedRelation: "v_asesores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tareas_contacto_id_fkey"
            columns: ["contacto_id"]
            isOneToOne: false
            referencedRelation: "contactos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tareas_creado_por_fkey"
            columns: ["creado_por"]
            isOneToOne: false
            referencedRelation: "v_asesores"
            referencedColumns: ["id"]
          },
        ]
      }
      transiciones: {
        Row: {
          estado_hasta: string | null
          etapa_desde: string | null
          etapa_hasta: string | null
          id: number
          inmobiliaria_id: string
          motivo: string | null
          ocurrido_at: string
          oportunidad_id: string
          origen: string
          usuario_id: string | null
        }
        Insert: {
          estado_hasta?: string | null
          etapa_desde?: string | null
          etapa_hasta?: string | null
          id?: never
          inmobiliaria_id: string
          motivo?: string | null
          ocurrido_at?: string
          oportunidad_id: string
          origen?: string
          usuario_id?: string | null
        }
        Update: {
          estado_hasta?: string | null
          etapa_desde?: string | null
          etapa_hasta?: string | null
          id?: never
          inmobiliaria_id?: string
          motivo?: string | null
          ocurrido_at?: string
          oportunidad_id?: string
          origen?: string
          usuario_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "transiciones_etapa_desde_fkey"
            columns: ["etapa_desde"]
            isOneToOne: false
            referencedRelation: "etapas"
            referencedColumns: ["codigo"]
          },
          {
            foreignKeyName: "transiciones_etapa_hasta_fkey"
            columns: ["etapa_hasta"]
            isOneToOne: false
            referencedRelation: "etapas"
            referencedColumns: ["codigo"]
          },
          {
            foreignKeyName: "transiciones_oportunidad_id_fkey"
            columns: ["oportunidad_id"]
            isOneToOne: false
            referencedRelation: "oportunidades"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transiciones_oportunidad_id_fkey"
            columns: ["oportunidad_id"]
            isOneToOne: false
            referencedRelation: "v_oportunidades"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transiciones_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "v_asesores"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      v_asesores: {
        Row: {
          email: string | null
          id: string | null
          inmobiliaria_id: string | null
          nombre_completo: string | null
          rol: string | null
          telefono: string | null
        }
        Insert: {
          email?: string | null
          id?: string | null
          inmobiliaria_id?: string | null
          nombre_completo?: string | null
          rol?: string | null
          telefono?: string | null
        }
        Update: {
          email?: string | null
          id?: string | null
          inmobiliaria_id?: string | null
          nombre_completo?: string | null
          rol?: string | null
          telefono?: string | null
        }
        Relationships: []
      }
      v_bot_callado: {
        Row: {
          atendido: boolean | null
          bot_caduca: boolean | null
          callado_desde: string | null
          callado_por: string | null
          callado_por_nombre: string | null
          contacto_id: string | null
          inmobiliaria_id: string | null
          motivo: string | null
          nombre: string | null
          telefono_e164: string | null
          ultimo_entrante_at: string | null
          vuelve_at: string | null
        }
        Relationships: []
      }
      v_visitas: {
        Row: {
          alcance: string | null
          asesor_id: string | null
          cliente_nombre: string | null
          cliente_telefono: string | null
          confirmada_at: string | null
          contacto_id: string | null
          estado: string | null
          fecha: string | null
          hora_fin: string | null
          hora_inicio: string | null
          id: string | null
          inmobiliaria_id: string | null
          inmueble_barrio: string | null
          inmueble_ciudad: string | null
          inmueble_id: string | null
          inmueble_titulo: string | null
          oportunidad_estado: string | null
          oportunidad_etapa: string | null
          oportunidad_id: string | null
          telefono_e164: string | null
          unidad: string | null
        }
        Relationships: []
      }
      v_citas: {
        Row: {
          alcance: string | null
          cliente_email: string | null
          cliente_nombre: string | null
          cliente_telefono: string | null
          confirmada_at: string | null
          created_at: string | null
          estado: string | null
          fecha: string | null
          hora_fin: string | null
          hora_inicio: string | null
          id: string | null
          inmobiliaria_id: string | null
          inmueble_id: string | null
          origen: string | null
          telefono_e164: string | null
          unidad: string | null
        }
        Insert: {
          alcance?: string | null
          cliente_email?: string | null
          cliente_nombre?: string | null
          cliente_telefono?: string | null
          confirmada_at?: string | null
          created_at?: string | null
          estado?: string | null
          fecha?: string | null
          hora_fin?: string | null
          hora_inicio?: string | null
          id?: string | null
          inmobiliaria_id?: string | null
          inmueble_id?: string | null
          origen?: string | null
          telefono_e164?: never
          unidad?: string | null
        }
        Update: {
          alcance?: string | null
          cliente_email?: string | null
          cliente_nombre?: string | null
          cliente_telefono?: string | null
          confirmada_at?: string | null
          created_at?: string | null
          estado?: string | null
          fecha?: string | null
          hora_fin?: string | null
          hora_inicio?: string | null
          id?: string | null
          inmobiliaria_id?: string | null
          inmueble_id?: string | null
          origen?: string | null
          telefono_e164?: never
          unidad?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "citas_inmueble_id_fkey"
            columns: ["inmueble_id"]
            isOneToOne: false
            referencedRelation: "v_inmuebles"
            referencedColumns: ["id"]
          },
        ]
      }
      v_inmuebles: {
        Row: {
          arrendasoft_id: number | null
          asesor_id: string | null
          banos: number | null
          barrio: string | null
          ciudad: string | null
          created_at: string | null
          direccion: string | null
          estado: string | null
          habitaciones: number | null
          id: string | null
          imagenes: Json | null
          inmobiliaria_id: string | null
          precio: number | null
          tipo_inmueble: string | null
          tipo_transaccion: string | null
          titulo: string | null
          unidad: string | null
        }
        Insert: {
          arrendasoft_id?: number | null
          asesor_id?: never
          banos?: number | null
          barrio?: string | null
          ciudad?: string | null
          created_at?: string | null
          direccion?: string | null
          estado?: string | null
          habitaciones?: number | null
          id?: string | null
          imagenes?: Json | null
          inmobiliaria_id?: string | null
          precio?: number | null
          tipo_inmueble?: string | null
          tipo_transaccion?: string | null
          titulo?: string | null
          unidad?: string | null
        }
        Update: {
          arrendasoft_id?: number | null
          asesor_id?: never
          banos?: number | null
          barrio?: string | null
          ciudad?: string | null
          created_at?: string | null
          direccion?: string | null
          estado?: string | null
          habitaciones?: number | null
          id?: string | null
          imagenes?: Json | null
          inmobiliaria_id?: string | null
          precio?: number | null
          tipo_inmueble?: string | null
          tipo_transaccion?: string | null
          titulo?: string | null
          unidad?: string | null
        }
        Relationships: []
      }
      v_oportunidades: {
        Row: {
          asesor_id: string | null
          cerrada_at: string | null
          contacto_id: string | null
          created_at: string | null
          embudo: string | null
          escalado_at: string | null
          estado: string | null
          estancada: boolean | null
          etapa: string | null
          etapa_at: string | null
          etapa_etiqueta: string | null
          etapa_orden: number | null
          id: string | null
          inmobiliaria_id: string | null
          inmueble_id: string | null
          motivo_perdida: string | null
          nombre: string | null
          telefono_e164: string | null
          ultima_actividad_at: string | null
          visita_realizada_origen: string | null
          zona: string | null
        }
        Relationships: [
          {
            foreignKeyName: "oportunidades_asesor_id_fkey"
            columns: ["asesor_id"]
            isOneToOne: false
            referencedRelation: "v_asesores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "oportunidades_contacto_id_fkey"
            columns: ["contacto_id"]
            isOneToOne: false
            referencedRelation: "contactos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "oportunidades_embudo_fkey"
            columns: ["embudo"]
            isOneToOne: false
            referencedRelation: "embudos"
            referencedColumns: ["codigo"]
          },
          {
            foreignKeyName: "oportunidades_etapa_del_embudo"
            columns: ["embudo", "etapa"]
            isOneToOne: false
            referencedRelation: "etapas"
            referencedColumns: ["embudo", "codigo"]
          },
          {
            foreignKeyName: "oportunidades_etapa_fkey"
            columns: ["etapa"]
            isOneToOne: false
            referencedRelation: "etapas"
            referencedColumns: ["codigo"]
          },
          {
            foreignKeyName: "oportunidades_inmueble_id_fkey"
            columns: ["inmueble_id"]
            isOneToOne: false
            referencedRelation: "v_inmuebles"
            referencedColumns: ["id"]
          },
        ]
      }
      v_timeline: {
        Row: {
          contacto_id: string | null
          cuerpo: string | null
          id: number | null
          inmobiliaria_id: string | null
          inmueble_barrio: string | null
          inmueble_id: string | null
          inmueble_titulo: string | null
          metadata: Json | null
          ocurrido_at: string | null
          origen: string | null
          tipo: string | null
        }
        Relationships: [
          {
            foreignKeyName: "actividades_contacto_id_fkey"
            columns: ["contacto_id"]
            isOneToOne: false
            referencedRelation: "contactos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "actividades_inmueble_id_fkey"
            columns: ["inmueble_id"]
            isOneToOne: false
            referencedRelation: "v_inmuebles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      abrir_caso_administrativo: {
        Args: { p_contacto_id: string }
        Returns: string
      }
      abrir_oportunidad: {
        Args: { p_contacto_id: string; p_embudo?: string }
        Returns: string
      }
      ajustar_envio_masivo: {
        Args: {
          p_frecuencia_dias: number
          p_horario: Json
          p_id: string
          p_minutos_entre_lotes: number
          p_tamano_lote: number
          p_tope_diario: number
        }
        Returns: undefined
      }
      analitica: {
        Args: { p_embudo?: string; p_periodo?: string }
        Returns: Json
      }
      anotar_respuestas_plataforma: { Args: never; Returns: number }
      archivar_era_kommo: { Args: { p_inmobiliaria_id: string }; Returns: Json }
      asignar_lead: {
        Args: { p_asesor_id?: string; p_contacto_id: string }
        Returns: boolean
      }
      backfill: { Args: { p_inmobiliaria_id: string }; Returns: Json }
      backfill_consentimiento: { Args: never; Returns: number }
      backfill_pipeline: {
        Args: never
        Returns: {
          con_zona: number
          escaladas: number
          oportunidades_creadas: number
        }[]
      }
      backfill_requerimientos: {
        Args: never
        Returns: {
          actualizados: number
          creados: number
          personas: number
        }[]
      }
      bandeja_contactos: {
        Args: {
          p_canal?: string
          p_cursor_at?: string
          p_cursor_id?: string
          p_limite?: number
          p_sin_telefono?: boolean
          p_solo_esperando?: boolean
          p_texto?: string
          p_tipo?: string
        }
        Returns: {
          asesor_id: string
          canal: string
          embudos_activos: string[]
          esperando_respuesta: boolean
          id: string
          linea_nombre: string
          n_actividades: number
          nombre: string
          orden_at: string
          origen: string
          sin_leer: number
          telefono_crudo: string
          telefono_e164: string
          tipo: string
          ultima_actividad_at: string
          ultimo_mensaje: string
          ultimo_mensaje_at: string
          ultimo_mensaje_tipo: string
        }[]
      }
      bot_atendido_desde: {
        Args: { p_contacto_id: string; p_desde: string }
        Returns: boolean
      }
      bot_puede_responder:
        | {
            Args: { p_inmobiliaria_id: string; p_telefono: string }
            Returns: boolean
          }
        | {
            Args: {
              p_inmobiliaria_id: string
              p_telefono: string
              p_wa_phone_number_id: string
            }
            Returns: boolean
          }
      bot_vuelve_at: { Args: { p_contacto_id: string }; Returns: string }
      calidad_nombre: { Args: { p_nombre: string }; Returns: number }
      cambiar_bot: {
        Args: { p_activo: boolean; p_contacto_id: string }
        Returns: boolean
      }
      cambiar_estado_envio_masivo: {
        Args: { p_accion: string; p_id: string }
        Returns: string
      }
      candidatos_reciclaje: {
        Args: { p_ahora?: string; p_limite?: number; p_linea_id: string }
        Returns: {
          contacto_id: string
          intento: number
          nombre: string
          telefono_e164: string
          nos_esperaba: boolean
          ultimo_mensaje_at: string
          ultimo_suyo_at: string
        }[]
      }
      cerrar_fantasmas: { Args: { p_dias?: number }; Returns: number }
      cerrar_oportunidad: {
        Args: {
          p_estado: string
          p_inmueble_id?: string
          p_motivo_perdida?: string
          p_nota?: string
          p_oportunidad_id: string
        }
        Returns: undefined
      }
      clientes_para: {
        Args: { p_inmueble_id: string; p_minimo?: number }
        Returns: {
          contacto_id: string
          especificidad: number
          estado: string
          etapa: string
          nombre: string
          oportunidad_id: string
          pidio: string
          puntaje: number
          requerimiento_id: string
          telefono_e164: string
          ultima_actividad_at: string
        }[]
      }
      coincidencias: {
        Args: {
          p_frescura_max?: number
          p_inmueble_id?: string
          p_limite?: number
          p_minimo?: number
          p_por_inmueble?: number
        }
        Returns: {
          barrio: string
          ciudad: string
          contacto_id: string
          disponible_desde: string
          especificidad: number
          etapa: string
          frescura: number
          habitaciones: number
          inmueble_id: string
          nombre: string
          oportunidad_id: string
          pidio: string
          precio: number
          puntaje: number
          requerimiento_id: string
          telefono_e164: string
          tipo_inmueble: string
          tipo_transaccion: string
          titulo: string
          total_clientes: number
          ultima_actividad_at: string
        }[]
      }
      completar_tarea: { Args: { p_tarea_id: string }; Returns: undefined }
      conectar_linea: {
        Args: {
          p_embudo: string
          p_inmobiliaria_id: string
          p_modo: string
          p_nombre?: string
          p_telefono_e164?: string
          p_token: string
          p_wa_phone_number_id: string
          p_waba_id: string
        }
        Returns: string
      }
      configurar_reciclador: {
        Args: {
          p_activo: boolean
          p_dias_atras: number
          p_horario?: Json
          p_horas_silencio: number
          p_incluir_esperando?: boolean
          p_linea_id: string
          p_max_intentos: number
          p_plantilla_id: string
          p_simulacion: boolean
          p_tope_diario: number
        }
        Returns: undefined
      }
      conteo_bandeja: {
        Args: never
        Returns: {
          admin_captacion_esperando: number
          admin_captacion_total: number
          admin_esperando: number
          admin_total: number
          captacion_esperando: number
          captacion_total: number
          comercial_esperando: number
          comercial_total: number
          total: number
          total_esperando: number
        }[]
      }
      convertir_a_administrativo: {
        Args: { p_contacto_id: string; p_es_ganada?: boolean }
        Returns: string
      }
      convertir_a_captacion: {
        Args: { p_contacto_id: string }
        Returns: string
      }
      crear_envio_masivo: {
        Args: {
          p_abrir_caso: boolean
          p_archivo_nombre: string
          p_columna_nombre: string
          p_columna_telefono: string
          p_columnas: string[]
          p_filas: Json
          p_nombre: string
          p_plantilla_id: string
          p_variables: Json
        }
        Returns: string
      }
      credencial_linea: {
        Args: { p_wa_phone_number_id: string }
        Returns: {
          embudo: string
          inmobiliaria_id: string
          linea_id: string
          modo: string
          token: string
          waba_id: string
        }[]
      }
      del_equipo: { Args: { p_contacto_id: string }; Returns: string }
      desmarcar_gestion_manual: {
        Args: { p_destinatario_id: string }
        Returns: undefined
      }
      despachar_envios_masivos: { Args: { p_ahora?: string }; Returns: number }
      despachar_reciclaje: { Args: { p_ahora?: string }; Returns: number }
      duracion_legible: { Args: { p_duracion: string }; Returns: string }
      en_horario_envio: {
        Args: { p_horario: Json; p_momento?: string }
        Returns: boolean
      }
      encender_bot_freno: { Args: { p_telefono: string }; Returns: boolean }
      encolar_envio: {
        Args: {
          p_contacto_id: string
          p_cuerpo: string
          p_inmueble_id?: string
          p_plantilla_id?: string
          p_wa_phone_number_id?: string
        }
        Returns: string
      }
      especificidad: { Args: { p_requerimiento_id: string }; Returns: number }
      esperando_desde: { Args: { p_contacto_id: string }; Returns: string }
      estado_sincronizacion: {
        Args: { l: Database["crm"]["Tables"]["lineas"]["Row"] }
        Returns: string
      }
      frescura: { Args: { p_ultima: string }; Returns: number }
      frescura_relevo: { Args: never; Returns: string }
      historial_reciclaje: {
        Args: { p_limite?: number; p_linea_id: string }
        Returns: {
          contacto_id: string
          creado_at: string
          error: string
          estado: string
          intento_id: string
          nombre: string
          numero: number
          respondio_at: string
          simulado: boolean
          telefono_e164: string
        }[]
      }
      horario_valido: { Args: { p_horario: Json }; Returns: boolean }
      hoy: { Args: never; Returns: string }
      hueco_variable: { Args: { p_variable: string }; Returns: string }
      identidades_de_conversacion: {
        Args: {
          p_kommo_contact: string
          p_kommo_lead: string
          p_telefono: string
        }
        Returns: Json
      }
      igual_zona: { Args: { a: string; b: string }; Returns: boolean }
      inicio_de_hoy: { Args: never; Returns: string }
      inmuebles_para: {
        Args: {
          p_contacto_id: string
          p_limite?: number
          p_minimo?: number
          p_rotar?: boolean
        }
        Returns: {
          barrio: string
          ciudad: string
          disponible_desde: string
          habitaciones: number
          inmueble_id: string
          precio: number
          puntaje: number
          tipo_inmueble: string
          titulo: string
        }[]
      }
      json_seguro: { Args: { p_texto: string }; Returns: Json }
      lanzar_envio_masivo: {
        Args: { p_confirmacion: number; p_id: string }
        Returns: number
      }
      linea_por_numero: {
        Args: { p_wa_phone_number_id: string }
        Returns: {
          bot_atiende: boolean
          embudo: string
          inmobiliaria_id: string
          nombre: string
        }[]
      }
      lote_reciclador: { Args: never; Returns: number }
      marcar_atendido: {
        Args: { p_contacto_id: string; p_nota?: string }
        Returns: undefined
      }
      marcar_envio_visto: { Args: { p_envio_id: string }; Returns: undefined }
      marcar_gestion_manual: {
        Args: { p_destinatario_id: string; p_nota?: string }
        Returns: string
      }
      marcar_leido: { Args: { p_contacto_id: string }; Returns: undefined }
      marcar_opt_out: {
        Args: { p_contacto_id: string; p_motivo?: string }
        Returns: boolean
      }
      mejor_nombre: {
        Args: { p_actual: string; p_candidato: string }
        Returns: string
      }
      mi_dia: {
        Args: { p_asesor?: string; p_limite?: number }
        Returns: {
          cita_id: string
          contacto_id: string
          cuando: string
          detalle: string
          nombre: string
          prioridad: number
          tarea_id: string
          telefono_e164: string
          tipo: string
          titulo: string
        }[]
      }
      motivo_exclusion_contacto: {
        Args: {
          p_contacto_id: string
          p_envio_masivo_id: string
          p_frecuencia_dias: number
        }
        Returns: string
      }
      retroceder_visita: { Args: { p_contacto_id: string }; Returns: boolean }
      seguimiento_visitas: {
        Args: { p_todas?: boolean }
        Returns: {
          asesor_id: string
          asesor_nombre: string
          cita_id: string
          contacto_id: string
          es_mia: boolean
          fase: string
          fase_at: string
          inmueble_barrio: string
          inmueble_ciudad: string
          inmueble_id: string
          inmueble_titulo: string
          nombre: string
          oportunidad_id: string
          telefono_e164: string
          visita_at: string
          visita_fecha: string
        }[]
      }
      mover_etapa: {
        Args: { p_etapa: string; p_motivo?: string; p_oportunidad_id: string }
        Returns: undefined
      }
      normaliza_zonas: { Args: { p: string[] }; Returns: string[] }
      normalizar_telefono: { Args: { p_tel: string }; Returns: string }
      orden_por_evidencia: { Args: { p_contacto_id: string }; Returns: number }
      pedir_envio_a_plataforma: {
        Args: { p_cuerpo: Json; p_token: string; p_url: string }
        Returns: number
      }
      pendientes_gestion_envio: {
        Args: { p_envio_masivo_id: string }
        Returns: {
          contacto_id: string
          datos: Json
          destinatario_id: string
          detalle: string
          fila: number
          gestion_nota: string
          gestionado: boolean
          gestionado_at: string
          gestionado_por: string
          gestionado_por_nombre: string
          motivo: string
          motivo_legible: string
          nombre: string
          resultado: string
          telefono_crudo: string
          telefono_e164: string
        }[]
      }
      publico_marketing: {
        Args: { p_dias_silencio?: number; p_limite?: number }
        Returns: {
          contacto_id: string
          dias_callado: number
          nombre: string
          telefono_e164: string
          ultima_actividad_at: string
        }[]
      }
      puede_escribir_libre: {
        Args: { p_contacto_id: string; p_wa_phone_number_id?: string }
        Returns: boolean
      }
      puntaje: {
        Args: {
          i_barrio: string
          i_ciudad: string
          i_estado: string
          i_hab: number
          i_precio: number
          i_tipo: string
          i_transaccion: string
          r_barrios: string[]
          r_ciudad: string
          r_hab_min: number
          r_precio_max: number
          r_tipos: string[]
          r_transaccion: string
        }
        Returns: number
      }
      puntaje_match: {
        Args: { p_inmueble_id: string; p_requerimiento_id: string }
        Returns: number
      }
      purgar_envios_masivos: {
        Args: { p_ahora?: string; p_dias?: number }
        Returns: number
      }
      reabrir_oportunidad: {
        Args: { p_oportunidad_id: string }
        Returns: undefined
      }
      reactivables: {
        Args: { p_dias?: number; p_limite?: number; p_salto?: number }
        Returns: {
          busca: string
          calzan: number
          contacto_id: string
          dias_callado: number
          nombre: string
          telefono_e164: string
          ultima_actividad_at: string
        }[]
      }
      reactivables_total: { Args: { p_dias?: number }; Returns: number }
      reactivar_bots: { Args: never; Returns: number }
      reactivar_relevos: { Args: never; Returns: number }
      recalcular_oportunidad: {
        Args: { p_abrir?: boolean; p_contacto_id: string }
        Returns: boolean
      }
      recalcular_pipeline: { Args: never; Returns: number }
      reclamar_si_huerfana: {
        Args: { p_contacto_id: string; p_usuario: string }
        Returns: undefined
      }
      recuperar_telefonos_desde_herramientas: {
        Args: { p_inmobiliaria_id: string }
        Returns: Json
      }
      refrescar_catalogo: {
        Args: never
        Returns: {
          nuevos: number
          se_fueron: number
          volvieron: number
        }[]
      }
      registrar_estado_envio: {
        Args: {
          p_error?: string
          p_error_codigo?: number
          p_estado: string
          p_wa_message_id: string
        }
        Returns: boolean
      }
      registrar_estado_linea: {
        Args: {
          p_error?: string
          p_error_codigo?: number
          p_evento: string
          p_progreso?: number
          p_request_id?: string
          p_wa_phone_number_id: string
        }
        Returns: boolean
      }
      registrar_fallo: {
        Args: {
          p_error: string
          p_fila: string
          p_inmobiliaria: string
          p_payload: Json
          p_tabla: string
          p_tipo: string
        }
        Returns: undefined
      }
      registrar_intento_incorporacion: {
        Args: {
          p_embudo: string
          p_error?: Json
          p_error_codigo?: string
          p_inmobiliaria_id: string
          p_ocurrido_at?: string
          p_resultado: string
          p_wa_phone_number_id?: string
          p_waba_id?: string
        }
        Returns: string
      }
      registrar_relevo: {
        Args: {
          p_ocurrido_at?: string
          p_telefono: string
          p_wa_phone_number_id: string
        }
        Returns: boolean
      }
      reintentar_eventos: { Args: { p_limite?: number }; Returns: Json }
      rellenar_cuerpo: {
        Args: { p_cuerpo: string; p_valores: Json }
        Returns: string
      }
      render_plantilla: {
        Args: {
          p_asesor?: string
          p_contacto_id?: string
          p_inmueble_id?: string
          p_plantilla_id: string
        }
        Returns: string
      }
      resolver_contacto: {
        Args: {
          p_identidades: Json
          p_inmobiliaria_id: string
          p_nombre?: string
          p_origen?: string
          p_telefono_crudo?: string
          p_tipo_contacto?: string
        }
        Returns: string
      }
      responsable_de: {
        Args: { p_contacto_id: string }
        Returns: {
          asesor_id: string
          nombre: string
        }[]
      }
      resultados_envio_masivo: {
        Args: { p_id: string }
        Returns: {
          baja: boolean
          contacto_id: string
          datos: Json
          detalle: string
          entregado_at: string
          enviado_at: string
          error: string
          error_codigo: number
          fallido_at: string
          fila: number
          leido_at: string
          motivo: string
          nombre: string
          respondio_at: string
          resultado: string
          telefono: string
        }[]
      }
      resumen_contacto: {
        Args: { p_contacto_id: string }
        Returns: {
          actividades_total: number
          esperando_segundos: number
          inmuebles: string[]
          mensajes_bot: number
          mensajes_cliente: number
          sin_leer: number
          solicitudes_horario: number
          ultimo_del_cliente_at: string
          visitas_agendadas: number
          visitas_canceladas: number
          visitas_realizadas: number
          visto_hasta: string
        }[]
      }
      resumen_envio_masivo: { Args: { p_id: string }; Returns: Json }
      resumen_reciclaje: {
        Args: { p_dias?: number; p_linea_id: string }
        Returns: {
          en_espera: number
          enviados: number
          fallidos: number
          respondieron: number
          simulados: number
        }[]
      }
      retirar_token: { Args: { p_texto: string }; Returns: string }
      sembrar_plantillas: { Args: never; Returns: number }
      sincronizar_escalamientos: { Args: never; Returns: number }
      sincronizar_plantillas: {
        Args: {
          p_completa?: boolean
          p_remotas: Json
          p_wa_phone_number_id: string
        }
        Returns: Json
      }
      solo_lineas_oficiales: {
        Args: { p_inmobiliaria_id: string }
        Returns: boolean
      }
      tablero: {
        Args: {
          p_asesor?: string
          p_embudo?: string
          p_limite?: number
          p_solo_pendiente?: boolean
          p_texto?: string
          p_zona?: string
        }
        Returns: {
          contacto_id: string
          escalado_at: string
          escalado_atendido: boolean
          escalado_sin_atender: boolean
          estancada: boolean
          etapa: string
          etapa_at: string
          etapa_orden: number
          id: string
          nombre: string
          telefono_e164: string
          total_en_etapa: number
          ultima_actividad_at: string
          visita_realizada_origen: string
          zona: string
        }[]
      }
      tiempo_en_estado: {
        Args: { p_embudo?: string }
        Returns: {
          cuantos: number
          dias_maximo: number
          dias_mediana: number
          etapa: string
          etiqueta: string
        }[]
      }
      valores_plantilla: {
        Args: {
          p_asesor?: string
          p_contacto_id?: string
          p_inmueble_id?: string
          p_plantilla_id: string
        }
        Returns: Json
      }
      variables_desconocidas: { Args: { p_cuerpo: string }; Returns: string[] }
      variables_disponibles: { Args: never; Returns: string[] }
      ventana_escalamiento: { Args: never; Returns: string }
      ventana_relevo: { Args: never; Returns: string }
      ventana_silencio_escalamiento: { Args: never; Returns: string }
      ventana_whatsapp: {
        Args: { p_contacto_id: string; p_wa_phone_number_id?: string }
        Returns: string
      }
      ya_esta_en_el_crm: {
        Args: { p_identidades: Json; p_inmobiliaria_id: string }
        Returns: boolean
      }
      zonas: {
        Args: never
        Returns: {
          oportunidades: number
          zona: string
        }[]
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      agente_comercial_conversaciones: {
        Row: {
          cliente_nombre: string | null
          created_at: string
          id: string
          inmobiliaria_id: string
          kommo_contact_id: string | null
          kommo_lead_id: string | null
          procesando_at: string | null
          referral: Json | null
          referral_ctwa_clid: string | null
          referral_source_id: string | null
          silencio_avisado_at: string | null
          telefono: string
          updated_at: string
        }
        Insert: {
          cliente_nombre?: string | null
          created_at?: string
          id?: string
          inmobiliaria_id: string
          kommo_contact_id?: string | null
          kommo_lead_id?: string | null
          procesando_at?: string | null
          referral?: Json | null
          referral_ctwa_clid?: string | null
          referral_source_id?: string | null
          silencio_avisado_at?: string | null
          telefono: string
          updated_at?: string
        }
        Update: {
          cliente_nombre?: string | null
          created_at?: string
          id?: string
          inmobiliaria_id?: string
          kommo_contact_id?: string | null
          kommo_lead_id?: string | null
          procesando_at?: string | null
          referral?: Json | null
          referral_ctwa_clid?: string | null
          referral_source_id?: string | null
          silencio_avisado_at?: string | null
          telefono?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "agente_comercial_conversaciones_inmobiliaria_id_fkey"
            columns: ["inmobiliaria_id"]
            isOneToOne: false
            referencedRelation: "inmobiliarias"
            referencedColumns: ["id"]
          },
        ]
      }
      agente_comercial_mensajes: {
        Row: {
          contenido: string
          conversacion_id: string
          created_at: string
          herramientas_usadas: Json | null
          id: string
          medio: Json | null
          rol: string
          wa_message_id: string | null
          wa_phone_number_id: string | null
        }
        Insert: {
          contenido: string
          conversacion_id: string
          created_at?: string
          herramientas_usadas?: Json | null
          id?: string
          medio?: Json | null
          rol: string
          wa_message_id?: string | null
          wa_phone_number_id?: string | null
        }
        Update: {
          contenido?: string
          conversacion_id?: string
          created_at?: string
          herramientas_usadas?: Json | null
          id?: string
          medio?: Json | null
          rol?: string
          wa_message_id?: string | null
          wa_phone_number_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "agente_comercial_mensajes_conversacion_id_fkey"
            columns: ["conversacion_id"]
            isOneToOne: false
            referencedRelation: "agente_comercial_conversaciones"
            referencedColumns: ["id"]
          },
        ]
      }
      agente_comercial_uso: {
        Row: {
          conversacion_id: string | null
          costo_usd: number
          created_at: string
          escalado: boolean
          etapa: string | null
          id: string
          inmobiliaria_id: string
          modelo: string
          tokens_cache: number
          tokens_entrada: number
          tokens_salida: number
        }
        Insert: {
          conversacion_id?: string | null
          costo_usd?: number
          created_at?: string
          escalado?: boolean
          etapa?: string | null
          id?: string
          inmobiliaria_id: string
          modelo: string
          tokens_cache?: number
          tokens_entrada?: number
          tokens_salida?: number
        }
        Update: {
          conversacion_id?: string | null
          costo_usd?: number
          created_at?: string
          escalado?: boolean
          etapa?: string | null
          id?: string
          inmobiliaria_id?: string
          modelo?: string
          tokens_cache?: number
          tokens_entrada?: number
          tokens_salida?: number
        }
        Relationships: [
          {
            foreignKeyName: "agente_comercial_uso_conversacion_id_fkey"
            columns: ["conversacion_id"]
            isOneToOne: false
            referencedRelation: "agente_comercial_conversaciones"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agente_comercial_uso_inmobiliaria_id_fkey"
            columns: ["inmobiliaria_id"]
            isOneToOne: false
            referencedRelation: "inmobiliarias"
            referencedColumns: ["id"]
          },
        ]
      }
      agentes_config: {
        Row: {
          activo: boolean
          agente: string
          id: string
          inmobiliaria_id: string
          limite_mensual_usd: number | null
          prompt_sistema: string | null
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          activo?: boolean
          agente: string
          id?: string
          inmobiliaria_id: string
          limite_mensual_usd?: number | null
          prompt_sistema?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          activo?: boolean
          agente?: string
          id?: string
          inmobiliaria_id?: string
          limite_mensual_usd?: number | null
          prompt_sistema?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "agentes_config_inmobiliaria_id_fkey"
            columns: ["inmobiliaria_id"]
            isOneToOne: false
            referencedRelation: "inmobiliarias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agentes_config_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
        ]
      }
      bi_artefactos: {
        Row: {
          contenido_markdown: string
          conversacion_id: string | null
          created_at: string
          id: string
          inmobiliaria_id: string
          resumen: string | null
          tipo: string
          titulo: string
          usuario_id: string | null
        }
        Insert: {
          contenido_markdown: string
          conversacion_id?: string | null
          created_at?: string
          id?: string
          inmobiliaria_id: string
          resumen?: string | null
          tipo?: string
          titulo: string
          usuario_id?: string | null
        }
        Update: {
          contenido_markdown?: string
          conversacion_id?: string | null
          created_at?: string
          id?: string
          inmobiliaria_id?: string
          resumen?: string | null
          tipo?: string
          titulo?: string
          usuario_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bi_artefactos_conversacion_id_fkey"
            columns: ["conversacion_id"]
            isOneToOne: false
            referencedRelation: "bi_conversaciones"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bi_artefactos_inmobiliaria_id_fkey"
            columns: ["inmobiliaria_id"]
            isOneToOne: false
            referencedRelation: "inmobiliarias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bi_artefactos_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
        ]
      }
      bi_conversaciones: {
        Row: {
          created_at: string
          id: string
          inmobiliaria_id: string
          titulo: string
          updated_at: string
          usuario_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          inmobiliaria_id: string
          titulo: string
          updated_at?: string
          usuario_id: string
        }
        Update: {
          created_at?: string
          id?: string
          inmobiliaria_id?: string
          titulo?: string
          updated_at?: string
          usuario_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bi_conversaciones_inmobiliaria_id_fkey"
            columns: ["inmobiliaria_id"]
            isOneToOne: false
            referencedRelation: "inmobiliarias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bi_conversaciones_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
        ]
      }
      bi_mensajes: {
        Row: {
          contenido: Json
          conversacion_id: string
          created_at: string
          id: string
          rol: string
        }
        Insert: {
          contenido: Json
          conversacion_id: string
          created_at?: string
          id?: string
          rol: string
        }
        Update: {
          contenido?: Json
          conversacion_id?: string
          created_at?: string
          id?: string
          rol?: string
        }
        Relationships: [
          {
            foreignKeyName: "bi_mensajes_conversacion_id_fkey"
            columns: ["conversacion_id"]
            isOneToOne: false
            referencedRelation: "bi_conversaciones"
            referencedColumns: ["id"]
          },
        ]
      }
      bi_uso: {
        Row: {
          conversacion_id: string | null
          costo_usd: number
          created_at: string
          id: string
          inmobiliaria_id: string
          modelo: string
          tokens_cache_escritura: number
          tokens_cache_lectura: number
          tokens_entrada: number
          tokens_salida: number
          usuario_id: string | null
        }
        Insert: {
          conversacion_id?: string | null
          costo_usd?: number
          created_at?: string
          id?: string
          inmobiliaria_id: string
          modelo: string
          tokens_cache_escritura?: number
          tokens_cache_lectura?: number
          tokens_entrada?: number
          tokens_salida?: number
          usuario_id?: string | null
        }
        Update: {
          conversacion_id?: string | null
          costo_usd?: number
          created_at?: string
          id?: string
          inmobiliaria_id?: string
          modelo?: string
          tokens_cache_escritura?: number
          tokens_cache_lectura?: number
          tokens_entrada?: number
          tokens_salida?: number
          usuario_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bi_uso_conversacion_id_fkey"
            columns: ["conversacion_id"]
            isOneToOne: false
            referencedRelation: "bi_conversaciones"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bi_uso_inmobiliaria_id_fkey"
            columns: ["inmobiliaria_id"]
            isOneToOne: false
            referencedRelation: "inmobiliarias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bi_uso_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
        ]
      }
      captacion_cola: {
        Row: {
          created_at: string
          estado: string
          fuente: string
          fuente_id: string | null
          id: string
          inmobiliaria_id: string
          precio: number | null
          prospecto_id: string | null
          titulo: string | null
          updated_at: string
          url: string
        }
        Insert: {
          created_at?: string
          estado?: string
          fuente: string
          fuente_id?: string | null
          id?: string
          inmobiliaria_id: string
          precio?: number | null
          prospecto_id?: string | null
          titulo?: string | null
          updated_at?: string
          url: string
        }
        Update: {
          created_at?: string
          estado?: string
          fuente?: string
          fuente_id?: string | null
          id?: string
          inmobiliaria_id?: string
          precio?: number | null
          prospecto_id?: string | null
          titulo?: string | null
          updated_at?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "captacion_cola_inmobiliaria_id_fkey"
            columns: ["inmobiliaria_id"]
            isOneToOne: false
            referencedRelation: "inmobiliarias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "captacion_cola_prospecto_id_fkey"
            columns: ["prospecto_id"]
            isOneToOne: false
            referencedRelation: "captacion_prospectos"
            referencedColumns: ["id"]
          },
        ]
      }
      captacion_prospectos: {
        Row: {
          area_m2: number | null
          asesor_id: string | null
          banos: number | null
          barrio: string | null
          base_tratamiento: string | null
          canal: string | null
          ciudad: string | null
          confianza_particular: number | null
          contacto_nombre: string | null
          contacto_perfil: string | null
          contacto_telefono: string | null
          created_at: string
          descripcion: string | null
          es_dueno_directo: boolean | null
          estado: string
          fecha_captura: string | null
          fecha_contacto: string | null
          fuente: string
          fuente_id: string | null
          habitaciones: number | null
          id: string
          inmobiliaria_id: string
          inmueble_id: string | null
          mensaje_borrador: string | null
          motivos: string | null
          n_seguimientos: number
          notas: string | null
          opt_out: boolean
          origen_dato: string | null
          precio: number | null
          proximo_seguimiento: string | null
          score: number | null
          tipo_inmueble: string | null
          tipo_transaccion: string | null
          titulo: string | null
          updated_at: string
          url: string | null
        }
        Insert: {
          area_m2?: number | null
          asesor_id?: string | null
          banos?: number | null
          barrio?: string | null
          base_tratamiento?: string | null
          canal?: string | null
          ciudad?: string | null
          confianza_particular?: number | null
          contacto_nombre?: string | null
          contacto_perfil?: string | null
          contacto_telefono?: string | null
          created_at?: string
          descripcion?: string | null
          es_dueno_directo?: boolean | null
          estado?: string
          fecha_captura?: string | null
          fecha_contacto?: string | null
          fuente: string
          fuente_id?: string | null
          habitaciones?: number | null
          id?: string
          inmobiliaria_id: string
          inmueble_id?: string | null
          mensaje_borrador?: string | null
          motivos?: string | null
          n_seguimientos?: number
          notas?: string | null
          opt_out?: boolean
          origen_dato?: string | null
          precio?: number | null
          proximo_seguimiento?: string | null
          score?: number | null
          tipo_inmueble?: string | null
          tipo_transaccion?: string | null
          titulo?: string | null
          updated_at?: string
          url?: string | null
        }
        Update: {
          area_m2?: number | null
          asesor_id?: string | null
          banos?: number | null
          barrio?: string | null
          base_tratamiento?: string | null
          canal?: string | null
          ciudad?: string | null
          confianza_particular?: number | null
          contacto_nombre?: string | null
          contacto_perfil?: string | null
          contacto_telefono?: string | null
          created_at?: string
          descripcion?: string | null
          es_dueno_directo?: boolean | null
          estado?: string
          fecha_captura?: string | null
          fecha_contacto?: string | null
          fuente?: string
          fuente_id?: string | null
          habitaciones?: number | null
          id?: string
          inmobiliaria_id?: string
          inmueble_id?: string | null
          mensaje_borrador?: string | null
          motivos?: string | null
          n_seguimientos?: number
          notas?: string | null
          opt_out?: boolean
          origen_dato?: string | null
          precio?: number | null
          proximo_seguimiento?: string | null
          score?: number | null
          tipo_inmueble?: string | null
          tipo_transaccion?: string | null
          titulo?: string | null
          updated_at?: string
          url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "captacion_prospectos_asesor_id_fkey"
            columns: ["asesor_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "captacion_prospectos_inmobiliaria_id_fkey"
            columns: ["inmobiliaria_id"]
            isOneToOne: false
            referencedRelation: "inmobiliarias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "captacion_prospectos_inmueble_id_fkey"
            columns: ["inmueble_id"]
            isOneToOne: false
            referencedRelation: "franjas_inmuebles"
            referencedColumns: ["inmueble_id"]
          },
          {
            foreignKeyName: "captacion_prospectos_inmueble_id_fkey"
            columns: ["inmueble_id"]
            isOneToOne: false
            referencedRelation: "inmuebles"
            referencedColumns: ["id"]
          },
        ]
      }
      captacion_uso: {
        Row: {
          costo_usd: number
          created_at: string
          id: string
          inmobiliaria_id: string
          modelo: string
          prospecto_id: string | null
          tokens_cache: number
          tokens_entrada: number
          tokens_salida: number
        }
        Insert: {
          costo_usd?: number
          created_at?: string
          id?: string
          inmobiliaria_id: string
          modelo: string
          prospecto_id?: string | null
          tokens_cache?: number
          tokens_entrada?: number
          tokens_salida?: number
        }
        Update: {
          costo_usd?: number
          created_at?: string
          id?: string
          inmobiliaria_id?: string
          modelo?: string
          prospecto_id?: string | null
          tokens_cache?: number
          tokens_entrada?: number
          tokens_salida?: number
        }
        Relationships: [
          {
            foreignKeyName: "captacion_uso_inmobiliaria_id_fkey"
            columns: ["inmobiliaria_id"]
            isOneToOne: false
            referencedRelation: "inmobiliarias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "captacion_uso_prospecto_id_fkey"
            columns: ["prospecto_id"]
            isOneToOne: false
            referencedRelation: "captacion_prospectos"
            referencedColumns: ["id"]
          },
        ]
      }
      citas: {
        Row: {
          alcance: string
          aptos_snapshot: Json | null
          cliente_email: string | null
          cliente_nombre: string
          cliente_telefono: string
          completada_at: string | null
          completada_por: string | null
          confirmacion_error: string | null
          confirmacion_fallida_at: string | null
          confirmada_at: string | null
          confirmada_por: string | null
          created_at: string
          estado: string
          fecha: string
          franja_id: string
          hora_fin: string
          hora_inicio: string
          id: string
          inmobiliaria_id: string
          inmueble_id: string
          kommo_contact_id: string | null
          kommo_lead_id: string | null
          notas: string | null
          origen: string
          unidad: string | null
        }
        Insert: {
          alcance?: string
          aptos_snapshot?: Json | null
          cliente_email?: string | null
          cliente_nombre: string
          cliente_telefono: string
          completada_at?: string | null
          completada_por?: string | null
          confirmacion_error?: string | null
          confirmacion_fallida_at?: string | null
          confirmada_at?: string | null
          confirmada_por?: string | null
          created_at?: string
          estado?: string
          fecha: string
          franja_id: string
          hora_fin: string
          hora_inicio: string
          id?: string
          inmobiliaria_id: string
          inmueble_id: string
          kommo_contact_id?: string | null
          kommo_lead_id?: string | null
          notas?: string | null
          origen?: string
          unidad?: string | null
        }
        Update: {
          alcance?: string
          aptos_snapshot?: Json | null
          cliente_email?: string | null
          cliente_nombre?: string
          cliente_telefono?: string
          completada_at?: string | null
          completada_por?: string | null
          confirmacion_error?: string | null
          confirmacion_fallida_at?: string | null
          confirmada_at?: string | null
          confirmada_por?: string | null
          created_at?: string
          estado?: string
          fecha?: string
          franja_id?: string
          hora_fin?: string
          hora_inicio?: string
          id?: string
          inmobiliaria_id?: string
          inmueble_id?: string
          kommo_contact_id?: string | null
          kommo_lead_id?: string | null
          notas?: string | null
          origen?: string
          unidad?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "citas_completada_por_fkey"
            columns: ["completada_por"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "citas_confirmada_por_fkey"
            columns: ["confirmada_por"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "citas_franja_id_fkey"
            columns: ["franja_id"]
            isOneToOne: false
            referencedRelation: "franjas_horarias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "citas_franja_id_fkey"
            columns: ["franja_id"]
            isOneToOne: false
            referencedRelation: "franjas_inmuebles"
            referencedColumns: ["franja_id"]
          },
          {
            foreignKeyName: "citas_inmobiliaria_id_fkey"
            columns: ["inmobiliaria_id"]
            isOneToOne: false
            referencedRelation: "inmobiliarias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "citas_inmueble_id_fkey"
            columns: ["inmueble_id"]
            isOneToOne: false
            referencedRelation: "franjas_inmuebles"
            referencedColumns: ["inmueble_id"]
          },
          {
            foreignKeyName: "citas_inmueble_id_fkey"
            columns: ["inmueble_id"]
            isOneToOne: false
            referencedRelation: "inmuebles"
            referencedColumns: ["id"]
          },
        ]
      }
      franjas_horarias: {
        Row: {
          asesor_id: string
          color: string | null
          creado_por: string
          created_at: string
          fecha: string
          hora_fin: string
          hora_inicio: string
          id: string
          inmobiliaria_id: string
          inmueble_id: string
        }
        Insert: {
          asesor_id: string
          color?: string | null
          creado_por: string
          created_at?: string
          fecha: string
          hora_fin: string
          hora_inicio: string
          id?: string
          inmobiliaria_id: string
          inmueble_id: string
        }
        Update: {
          asesor_id?: string
          color?: string | null
          creado_por?: string
          created_at?: string
          fecha?: string
          hora_fin?: string
          hora_inicio?: string
          id?: string
          inmobiliaria_id?: string
          inmueble_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "franjas_horarias_asesor_id_fkey"
            columns: ["asesor_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "franjas_horarias_creado_por_fkey"
            columns: ["creado_por"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "franjas_horarias_inmobiliaria_id_fkey"
            columns: ["inmobiliaria_id"]
            isOneToOne: false
            referencedRelation: "inmobiliarias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "franjas_horarias_inmueble_id_fkey"
            columns: ["inmueble_id"]
            isOneToOne: false
            referencedRelation: "franjas_inmuebles"
            referencedColumns: ["inmueble_id"]
          },
          {
            foreignKeyName: "franjas_horarias_inmueble_id_fkey"
            columns: ["inmueble_id"]
            isOneToOne: false
            referencedRelation: "inmuebles"
            referencedColumns: ["id"]
          },
        ]
      }
      inmobiliarias: {
        Row: {
          created_at: string
          id: string
          nit: string
          nombre: string
        }
        Insert: {
          created_at?: string
          id?: string
          nit: string
          nombre: string
        }
        Update: {
          created_at?: string
          id?: string
          nit?: string
          nombre?: string
        }
        Relationships: []
      }
      inmuebles: {
        Row: {
          arrendasoft_contrato_id: string | null
          arrendasoft_contrato_info: Json | null
          arrendasoft_id: number | null
          asesor_id: string | null
          asesor_id_override: string | null
          banos: number | null
          barrio: string | null
          ciudad: string | null
          created_at: string
          descripcion: string | null
          direccion: string
          empalme_contacto_nombre: string | null
          empalme_contacto_telefono: string | null
          estado: string
          estado_erp: string | null
          estado_override: string | null
          habitaciones: number | null
          id: string
          imagenes: Json | null
          inmobiliaria_id: string
          precio: number
          precio_oferta: number | null
          tipo_inmueble: string
          tipo_transaccion: string
          titulo: string
          unidad: string | null
        }
        Insert: {
          arrendasoft_contrato_id?: string | null
          arrendasoft_contrato_info?: Json | null
          arrendasoft_id?: number | null
          asesor_id?: string | null
          asesor_id_override?: string | null
          banos?: number | null
          barrio?: string | null
          ciudad?: string | null
          created_at?: string
          descripcion?: string | null
          direccion: string
          empalme_contacto_nombre?: string | null
          empalme_contacto_telefono?: string | null
          estado?: string
          estado_erp?: string | null
          estado_override?: string | null
          habitaciones?: number | null
          id?: string
          imagenes?: Json | null
          inmobiliaria_id: string
          precio: number
          precio_oferta?: number | null
          tipo_inmueble: string
          tipo_transaccion: string
          titulo: string
          unidad?: string | null
        }
        Update: {
          arrendasoft_contrato_id?: string | null
          arrendasoft_contrato_info?: Json | null
          arrendasoft_id?: number | null
          asesor_id?: string | null
          asesor_id_override?: string | null
          banos?: number | null
          barrio?: string | null
          ciudad?: string | null
          created_at?: string
          descripcion?: string | null
          direccion?: string
          empalme_contacto_nombre?: string | null
          empalme_contacto_telefono?: string | null
          estado?: string
          estado_erp?: string | null
          estado_override?: string | null
          habitaciones?: number | null
          id?: string
          imagenes?: Json | null
          inmobiliaria_id?: string
          precio?: number
          precio_oferta?: number | null
          tipo_inmueble?: string
          tipo_transaccion?: string
          titulo?: string
          unidad?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "inmuebles_asesor_id_fkey"
            columns: ["asesor_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inmuebles_asesor_id_override_fkey"
            columns: ["asesor_id_override"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inmuebles_inmobiliaria_id_fkey"
            columns: ["inmobiliaria_id"]
            isOneToOne: false
            referencedRelation: "inmobiliarias"
            referencedColumns: ["id"]
          },
        ]
      }
      integraciones_mercadolibre: {
        Row: {
          access_token: string
          conectado_por: string | null
          created_at: string
          expires_at: string
          id: string
          inmobiliaria_id: string
          ml_nickname: string | null
          ml_user_id: string | null
          refresh_token: string
          scope: string | null
          updated_at: string
        }
        Insert: {
          access_token: string
          conectado_por?: string | null
          created_at?: string
          expires_at: string
          id?: string
          inmobiliaria_id: string
          ml_nickname?: string | null
          ml_user_id?: string | null
          refresh_token: string
          scope?: string | null
          updated_at?: string
        }
        Update: {
          access_token?: string
          conectado_por?: string | null
          created_at?: string
          expires_at?: string
          id?: string
          inmobiliaria_id?: string
          ml_nickname?: string | null
          ml_user_id?: string | null
          refresh_token?: string
          scope?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "integraciones_mercadolibre_conectado_por_fkey"
            columns: ["conectado_por"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "integraciones_mercadolibre_inmobiliaria_id_fkey"
            columns: ["inmobiliaria_id"]
            isOneToOne: true
            referencedRelation: "inmobiliarias"
            referencedColumns: ["id"]
          },
        ]
      }
      inventarios: {
        Row: {
          arrendasoft_contrato_id: string | null
          cedula_asesor_metadata: Json | null
          cedula_asesor_url: string | null
          cedula_inquilino_metadata: Json | null
          cedula_inquilino_url: string | null
          contrato_id_propuesto: string | null
          creado_por: string | null
          created_at: string
          estado: string
          firma_asesor_url: string | null
          firma_inquilino_url: string | null
          firmado_at: string | null
          id: string
          inmueble_id: string
          items: Json
          selfie_asesor_url: string | null
          selfie_inquilino_url: string | null
          titulo: string
        }
        Insert: {
          arrendasoft_contrato_id?: string | null
          cedula_asesor_metadata?: Json | null
          cedula_asesor_url?: string | null
          cedula_inquilino_metadata?: Json | null
          cedula_inquilino_url?: string | null
          contrato_id_propuesto?: string | null
          creado_por?: string | null
          created_at?: string
          estado?: string
          firma_asesor_url?: string | null
          firma_inquilino_url?: string | null
          firmado_at?: string | null
          id?: string
          inmueble_id: string
          items: Json
          selfie_asesor_url?: string | null
          selfie_inquilino_url?: string | null
          titulo: string
        }
        Update: {
          arrendasoft_contrato_id?: string | null
          cedula_asesor_metadata?: Json | null
          cedula_asesor_url?: string | null
          cedula_inquilino_metadata?: Json | null
          cedula_inquilino_url?: string | null
          contrato_id_propuesto?: string | null
          creado_por?: string | null
          created_at?: string
          estado?: string
          firma_asesor_url?: string | null
          firma_inquilino_url?: string | null
          firmado_at?: string | null
          id?: string
          inmueble_id?: string
          items?: Json
          selfie_asesor_url?: string | null
          selfie_inquilino_url?: string | null
          titulo?: string
        }
        Relationships: [
          {
            foreignKeyName: "inventarios_creado_por_fkey"
            columns: ["creado_por"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventarios_inmueble_id_fkey"
            columns: ["inmueble_id"]
            isOneToOne: false
            referencedRelation: "franjas_inmuebles"
            referencedColumns: ["inmueble_id"]
          },
          {
            foreignKeyName: "inventarios_inmueble_id_fkey"
            columns: ["inmueble_id"]
            isOneToOne: false
            referencedRelation: "inmuebles"
            referencedColumns: ["id"]
          },
        ]
      }
      solicitudes_apertura: {
        Row: {
          alcance: string
          cita_id: string | null
          cliente_email: string | null
          cliente_nombre: string
          cliente_telefono: string
          created_at: string
          decidido_at: string | null
          decidido_por: string | null
          estado: string
          fecha: string
          hora_fin: string
          hora_inicio: string
          id: string
          inmobiliaria_id: string
          inmueble_id: string
          motivo_denegacion: string | null
          notas: string | null
          tipo_transaccion: string | null
          unidad: string | null
        }
        Insert: {
          alcance?: string
          cita_id?: string | null
          cliente_email?: string | null
          cliente_nombre: string
          cliente_telefono: string
          created_at?: string
          decidido_at?: string | null
          decidido_por?: string | null
          estado?: string
          fecha: string
          hora_fin: string
          hora_inicio: string
          id?: string
          inmobiliaria_id: string
          inmueble_id: string
          motivo_denegacion?: string | null
          notas?: string | null
          tipo_transaccion?: string | null
          unidad?: string | null
        }
        Update: {
          alcance?: string
          cita_id?: string | null
          cliente_email?: string | null
          cliente_nombre?: string
          cliente_telefono?: string
          created_at?: string
          decidido_at?: string | null
          decidido_por?: string | null
          estado?: string
          fecha?: string
          hora_fin?: string
          hora_inicio?: string
          id?: string
          inmobiliaria_id?: string
          inmueble_id?: string
          motivo_denegacion?: string | null
          notas?: string | null
          tipo_transaccion?: string | null
          unidad?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "solicitudes_apertura_cita_id_fkey"
            columns: ["cita_id"]
            isOneToOne: false
            referencedRelation: "citas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "solicitudes_apertura_decidido_por_fkey"
            columns: ["decidido_por"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "solicitudes_apertura_inmobiliaria_id_fkey"
            columns: ["inmobiliaria_id"]
            isOneToOne: false
            referencedRelation: "inmobiliarias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "solicitudes_apertura_inmueble_id_fkey"
            columns: ["inmueble_id"]
            isOneToOne: false
            referencedRelation: "franjas_inmuebles"
            referencedColumns: ["inmueble_id"]
          },
          {
            foreignKeyName: "solicitudes_apertura_inmueble_id_fkey"
            columns: ["inmueble_id"]
            isOneToOne: false
            referencedRelation: "inmuebles"
            referencedColumns: ["id"]
          },
        ]
      }
      tareas: {
        Row: {
          completada_at: string | null
          completada_por: string | null
          created_at: string
          entidad_id: string | null
          entidad_tipo: string
          estado: string
          evento_origen: string | null
          evento_titulo: string
          id: string
          inmobiliaria_id: string
          titulo: string
          usuario_id: string | null
        }
        Insert: {
          completada_at?: string | null
          completada_por?: string | null
          created_at?: string
          entidad_id?: string | null
          entidad_tipo?: string
          estado?: string
          evento_origen?: string | null
          evento_titulo: string
          id?: string
          inmobiliaria_id: string
          titulo: string
          usuario_id?: string | null
        }
        Update: {
          completada_at?: string | null
          completada_por?: string | null
          created_at?: string
          entidad_id?: string | null
          entidad_tipo?: string
          estado?: string
          evento_origen?: string | null
          evento_titulo?: string
          id?: string
          inmobiliaria_id?: string
          titulo?: string
          usuario_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tareas_completada_por_fkey"
            columns: ["completada_por"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tareas_inmobiliaria_id_fkey"
            columns: ["inmobiliaria_id"]
            isOneToOne: false
            referencedRelation: "inmobiliarias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tareas_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
        ]
      }
      usuarios: {
        Row: {
          activo: boolean
          created_at: string
          desactivado_at: string | null
          email: string
          id: string
          inmobiliaria_id: string
          nombre_completo: string
          rol: string
          telefono: string | null
        }
        Insert: {
          activo?: boolean
          created_at?: string
          desactivado_at?: string | null
          email: string
          id: string
          inmobiliaria_id: string
          nombre_completo: string
          rol: string
          telefono?: string | null
        }
        Update: {
          activo?: boolean
          created_at?: string
          desactivado_at?: string | null
          email?: string
          id?: string
          inmobiliaria_id?: string
          nombre_completo?: string
          rol?: string
          telefono?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "usuarios_inmobiliaria_id_fkey"
            columns: ["inmobiliaria_id"]
            isOneToOne: false
            referencedRelation: "inmobiliarias"
            referencedColumns: ["id"]
          },
        ]
      }
      webhook_logs: {
        Row: {
          asesor_nombre: string
          created_at: string
          error_detalles: string | null
          estado: string
          files_count: number
          files_size_bytes: number
          id: string
          inmobiliaria_id: string
          payload: Json
          precio: number
          titulo_captacion: string
          usuario_id: string | null
        }
        Insert: {
          asesor_nombre: string
          created_at?: string
          error_detalles?: string | null
          estado?: string
          files_count?: number
          files_size_bytes?: number
          id?: string
          inmobiliaria_id: string
          payload: Json
          precio: number
          titulo_captacion: string
          usuario_id?: string | null
        }
        Update: {
          asesor_nombre?: string
          created_at?: string
          error_detalles?: string | null
          estado?: string
          files_count?: number
          files_size_bytes?: number
          id?: string
          inmobiliaria_id?: string
          payload?: Json
          precio?: number
          titulo_captacion?: string
          usuario_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "webhook_logs_inmobiliaria_id_fkey"
            columns: ["inmobiliaria_id"]
            isOneToOne: false
            referencedRelation: "inmobiliarias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "webhook_logs_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      franjas_inmuebles: {
        Row: {
          asesor_id: string | null
          fecha: string | null
          franja_id: string | null
          hora_fin: string | null
          hora_inicio: string | null
          inmobiliaria_id: string | null
          inmueble_id: string | null
        }
        Relationships: [
          {
            foreignKeyName: "franjas_horarias_asesor_id_fkey"
            columns: ["asesor_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "franjas_horarias_inmobiliaria_id_fkey"
            columns: ["inmobiliaria_id"]
            isOneToOne: false
            referencedRelation: "inmobiliarias"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      adquirir_bloqueo_agente: {
        Args: { p_conversacion_id: string; p_segundos?: number }
        Returns: boolean
      }
      agendar_cita: {
        Args: {
          p_alcance?: string
          p_aptos_snapshot?: Json
          p_cliente_email?: string
          p_cliente_nombre: string
          p_cliente_telefono: string
          p_fecha: string
          p_hora_fin: string
          p_hora_inicio: string
          p_inmueble_id: string
          p_notas?: string
          p_unidad?: string
        }
        Returns: Json
      }
      agendar_cita_por_texto: {
        Args: {
          p_alcance?: string
          p_cliente_email?: string
          p_cliente_nombre: string
          p_cliente_telefono: string
          p_fecha: string
          p_hora_fin: string
          p_hora_inicio: string
          p_notas?: string
          p_texto: string
          p_tipo_transaccion?: string
        }
        Returns: Json
      }
      agente_comercial_pausado: {
        Args: { p_inmobiliaria: string }
        Returns: boolean
      }
      buscar_inmueble_por_codigo: { Args: { p_codigo: string }; Returns: Json }
      cancelar_cita: {
        Args: { p_cita_id: string; p_cliente_telefono: string }
        Returns: Json
      }
      consultar_disponibilidad: {
        Args: {
          p_fecha_desde?: string
          p_fecha_hasta?: string
          p_inmueble_id: string
        }
        Returns: {
          asesor: string
          fecha: string
          franja_id: string
          hora_fin: string
          hora_inicio: string
        }[]
      }
      consultar_disponibilidad_por_texto: {
        Args: {
          p_fecha_desde?: string
          p_fecha_hasta?: string
          p_texto: string
          p_tipo_transaccion?: string
        }
        Returns: {
          aptos: Json
          aptos_count: number
          asesor: string
          direccion: string
          fecha: string
          franja_id: string
          hora_fin: string
          hora_inicio: string
          inmueble_id: string
          modo: string
          titulo: string
          unidad: string
        }[]
      }
      crear_tarea_actualizar_inmuebles: { Args: never; Returns: undefined }
      get_my_inmobiliaria: { Args: never; Returns: string }
      get_my_role: { Args: never; Returns: string }
      inmuebles_de_mi_agenda: { Args: never; Returns: string[] }
      liberar_bloqueo_agente: {
        Args: { p_conversacion_id: string }
        Returns: undefined
      }
      desmarcar_cita: { Args: { p_cita_id: string }; Returns: Json }
      marcar_cita_no_asistio: { Args: { p_cita_id: string }; Returns: Json }
      marcar_cita_realizada: { Args: { p_cita_id: string }; Returns: Json }
      resolver_inmuebles_por_texto: {
        Args: { p_texto: string; p_tipo_transaccion?: string }
        Returns: {
          banos: number
          direccion: string
          habitaciones: number
          id: string
          precio: number
          tipo_transaccion: string
          titulo: string
          unidad: string
        }[]
      }
      solicitar_apertura_agenda: {
        Args: {
          p_alcance?: string
          p_cliente_email?: string
          p_cliente_nombre: string
          p_cliente_telefono: string
          p_fecha: string
          p_hora_fin: string
          p_hora_inicio: string
          p_notas?: string
          p_texto: string
          p_tipo_transaccion?: string
        }
        Returns: Json
      }
      ubicacion_key: {
        Args: { p_direccion: string; p_unidad: string }
        Returns: string
      }
      unaccent: { Args: { "": string }; Returns: string }
    }
    Enums: {
      [_ in never]: never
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
  crm: {
    Enums: {},
  },
  public: {
    Enums: {},
  },
} as const

