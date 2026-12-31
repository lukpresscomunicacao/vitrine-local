import { supabase } from './supabase';

function toParams(name: string, input: Record<string, unknown>): Record<string, unknown> {
  switch (name) {
    case 'listar':
      return { p_offset: Number(input.offset ?? 0) };
    case 'salvar':
      return {
        p_id: Number(input.id ?? 0),
        p_nome: String(input.nome ?? ''),
        p_dados: String(input.dados ?? '{}'),
      };
    case 'publicar':
      return { p_id: Number(input.id ?? 0) };
    case 'ver':
    case 'previa':
      return { p_hash: String(input.hash ?? '') };
    default:
      return {};
  }
}

export async function api(name: string, input: Record<string, unknown> = {}, _pub = false) {
  const { data, error } = await supabase.rpc(name, toParams(name, input));
  if (error) throw new Error('Não foi possível concluir. Tente novamente.');
  const rows: Record<string, unknown>[] = Array.isArray(data) ? data : data ? [data] : [];
  return rows.map((v) => ({ ...v, dados: decode(v.dados) }));
}

export function decode(v: unknown): Record<string, string | boolean> {
  if (!v) return {};
  if (typeof v === 'string') return JSON.parse(v);
  const o = v as { value?: string };
  return o.value ? JSON.parse(o.value) : (v as Record<string, string | boolean>);
}
