import { Suspense } from "react";

import { Mapa } from "../mapa/components/Mapa";
import { EstruturaHub } from "@/components/shared/EstruturaHub";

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