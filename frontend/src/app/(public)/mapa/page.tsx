import { Suspense } from "react";
import { EstruturaHub } from "@/components/shared/EstruturaHub";
import { Mapa } from "../mapa/components/Mapa";

export default function MapaPage() {
  return (
    <EstruturaHub>
      <div className="mx-auto w-full max-w-7xl px-4 pb-12">
        <Suspense
          fallback={
            <p role="status" className="py-10 text-center text-zinc-600">
              Carregando mapa...
            </p>
          }
        >
          <Mapa />
        </Suspense>
      </div>
    </EstruturaHub>
  );
}
