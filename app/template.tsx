import { FundidoPantalla } from "@/components/movimiento";

// Se vuelve a montar en cada navegación: da un fundido corto entre pantallas.
export default function Plantilla({ children }: { children: React.ReactNode }) {
  return <FundidoPantalla>{children}</FundidoPantalla>;
}
