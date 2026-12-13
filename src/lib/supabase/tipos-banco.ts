// Gerado pelo conector do Supabase a partir do projeto `kerosegg` (sa-east-1). Não editar à mão:
// gerar de novo depois de cada migration.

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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      auditoria: {
        Row: {
          acao: string
          autor: string | null
          detalhe: NonNullable<Json>
          id: number
          quando: string
        }
        ComputedFields: never
        Insert: {
          acao: string
          autor?: string | null
          detalhe?: NonNullable<Json>
          id?: never
          quando?: string
        }
        Update: {
          acao?: string
          autor?: string | null
          detalhe?: NonNullable<Json>
          id?: never
          quando?: string
        }
        Relationships: []
      }
      candidatos: {
        Row: {
          apelido: string
          eleicao_id: string
          foto_path: string | null
          funcionario_id: string
          id: string
        }
        ComputedFields: never
        Insert: {
          apelido: string
          eleicao_id: string
          foto_path?: string | null
          funcionario_id: string
          id?: string
        }
        Update: {
          apelido?: string
          eleicao_id?: string
          foto_path?: string | null
          funcionario_id?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "candidatos_eleicao_id_fkey"
            columns: ["eleicao_id"]
            isOneToOne: false
            referencedRelation: "eleicoes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "candidatos_funcionario_id_fkey"
            columns: ["funcionario_id"]
            isOneToOne: false
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
        ]
      }
      eleicoes: {
        Row: {
          empresa_id: string
          encerrada_embaralhada: boolean
          fim: string
          id: string
          inicio: string
          suplentes: number
          titulares: number
          token: string
        }
        ComputedFields: never
        Insert: {
          empresa_id: string
          encerrada_embaralhada?: boolean
          fim: string
          id?: string
          inicio: string
          suplentes?: number
          titulares: number
          token: string
        }
        Update: {
          empresa_id?: string
          encerrada_embaralhada?: boolean
          fim?: string
          id?: string
          inicio?: string
          suplentes?: number
          titulares?: number
          token?: string
        }
        Relationships: [
          {
            foreignKeyName: "eleicoes_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      empresas: {
        Row: {
          cidade: string | null
          cnpj: string
          criada_em: string
          email_rh: string | null
          id: string
          logo_path: string | null
          nome_fantasia: string | null
          razao_social: string
          uf: string | null
        }
        ComputedFields: never
        Insert: {
          cidade?: string | null
          cnpj: string
          criada_em?: string
          email_rh?: string | null
          id?: string
          logo_path?: string | null
          nome_fantasia?: string | null
          razao_social: string
          uf?: string | null
        }
        Update: {
          cidade?: string | null
          cnpj?: string
          criada_em?: string
          email_rh?: string | null
          id?: string
          logo_path?: string | null
          nome_fantasia?: string | null
          razao_social?: string
          uf?: string | null
        }
        Relationships: []
      }
      funcionarios: {
        Row: {
          admissao: string
          ativo: boolean
          cpf_final: string
          cpf_hash: string
          empresa_id: string
          funcao: string
          id: string
          nascimento: string
          nome: string
          setor: string
        }
        ComputedFields: never
        Insert: {
          admissao: string
          ativo?: boolean
          cpf_final: string
          cpf_hash: string
          empresa_id: string
          funcao: string
          id?: string
          nascimento: string
          nome: string
          setor: string
        }
        Update: {
          admissao?: string
          ativo?: boolean
          cpf_final?: string
          cpf_hash?: string
          empresa_id?: string
          funcao?: string
          id?: string
          nascimento?: string
          nome?: string
          setor?: string
        }
        Relationships: [
          {
            foreignKeyName: "funcionarios_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      participacao: {
        Row: {
          dia: string
          eleicao_id: string
          funcionario_id: string
        }
        ComputedFields: never
        Insert: {
          dia: string
          eleicao_id: string
          funcionario_id: string
        }
        Update: {
          dia?: string
          eleicao_id?: string
          funcionario_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "participacao_eleicao_id_fkey"
            columns: ["eleicao_id"]
            isOneToOne: false
            referencedRelation: "eleicoes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "participacao_funcionario_id_fkey"
            columns: ["funcionario_id"]
            isOneToOne: false
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
        ]
      }
      pedidos_site: {
        Row: {
          campos: NonNullable<Json>
          id: string
          nome: string
          origem: string
          recebido_em: string
          telefone: string
        }
        ComputedFields: never
        Insert: {
          campos?: NonNullable<Json>
          id: string
          nome: string
          origem: string
          recebido_em?: string
          telefone: string
        }
        Update: {
          campos?: NonNullable<Json>
          id?: string
          nome?: string
          origem?: string
          recebido_em?: string
          telefone?: string
        }
        Relationships: []
      }
      perfis: {
        Row: {
          empresa_id: string | null
          foto_path: string | null
          nome: string | null
          papel: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          empresa_id?: string | null
          foto_path?: string | null
          nome?: string | null
          papel: string
          user_id: string
        }
        Update: {
          empresa_id?: string | null
          foto_path?: string | null
          nome?: string | null
          papel?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "perfis_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      sessoes_voto: {
        Row: {
          eleicao_id: string
          expira_em: string
          funcionario_id: string
          id: string
        }
        ComputedFields: never
        Insert: {
          eleicao_id: string
          expira_em: string
          funcionario_id: string
          id?: string
        }
        Update: {
          eleicao_id?: string
          expira_em?: string
          funcionario_id?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sessoes_voto_eleicao_id_fkey"
            columns: ["eleicao_id"]
            isOneToOne: false
            referencedRelation: "eleicoes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sessoes_voto_funcionario_id_fkey"
            columns: ["funcionario_id"]
            isOneToOne: false
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
        ]
      }
      tentativas_acesso: {
        Row: {
          cpf_hash: string
          criado_em: string
          eleicao_id: string
          id: number
          ip_hash: string
          sucesso: boolean
        }
        ComputedFields: never
        Insert: {
          cpf_hash: string
          criado_em?: string
          eleicao_id: string
          id?: never
          ip_hash: string
          sucesso: boolean
        }
        Update: {
          cpf_hash?: string
          criado_em?: string
          eleicao_id?: string
          id?: never
          ip_hash?: string
          sucesso?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "tentativas_acesso_eleicao_id_fkey"
            columns: ["eleicao_id"]
            isOneToOne: false
            referencedRelation: "eleicoes"
            referencedColumns: ["id"]
          },
        ]
      }
      votos: {
        Row: {
          candidato_id: string | null
          eleicao_id: string
          id: string
        }
        ComputedFields: never
        Insert: {
          candidato_id?: string | null
          eleicao_id: string
          id?: string
        }
        Update: {
          candidato_id?: string | null
          eleicao_id?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "votos_candidato_id_fkey"
            columns: ["candidato_id"]
            isOneToOne: false
            referencedRelation: "candidatos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "votos_eleicao_id_fkey"
            columns: ["eleicao_id"]
            isOneToOne: false
            referencedRelation: "eleicoes"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      _dados_sessao: { Args: { p_sessao_id: string }; Returns: Json }
      _pode_ver_eleicao: { Args: { p_eleicao_id: string }; Returns: boolean }
      _resultado: { Args: { p_eleicao_id: string }; Returns: Json }
      andamento: { Args: { p_eleicao_id: string }; Returns: Json }
      embaralhar_votos: { Args: { p_eleicao_id: string }; Returns: undefined }
      iniciar_votacao: {
        Args: {
          p_cpf_hash: string
          p_ip_hash: string
          p_nascimento: string
          p_token: string
        }
        Returns: Json
      }
      meu_papel: { Args: Record<PropertyKey, never>; Returns: string }
      minha_empresa: { Args: Record<PropertyKey, never>; Returns: string }
      registrar_voto: {
        Args: { p_candidato_id: string; p_sessao_id: string }
        Returns: Json
      }
      resultado: { Args: { p_eleicao_id: string }; Returns: Json }
      resultado_por_token: { Args: { p_token: string }; Returns: Json }
      sessao_valida: { Args: { p_sessao_id: string }; Returns: Json }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

export type Tabela<N extends keyof Database["public"]["Tables"]> = Database["public"]["Tables"][N]["Row"]
export type TabelaNova<N extends keyof Database["public"]["Tables"]> = Database["public"]["Tables"][N]["Insert"]
export type TabelaMudanca<N extends keyof Database["public"]["Tables"]> = Database["public"]["Tables"][N]["Update"]
