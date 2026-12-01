import { EstruturaTotem } from "@/components/shared/EstruturaTotem";
import { Mapa } from "./components/Mapa";
;
export default async function PaginaMapa({
    searchParams,
}:{searchParams:Promise<{sala?: string}>;}){
    const {sala} = await searchParams;
    return(
        <EstruturaTotem mostrarNoticias={false}>
            <Mapa salaInicial = {sala}></Mapa>
        </EstruturaTotem>
    )
}