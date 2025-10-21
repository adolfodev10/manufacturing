interface Funcao {
    funcao: {
        id_funcao: string;
        name_funcao:string;
        category?:string; funcoes
    }[]
}


interface FuncaoById {
    funcao: {
        id_funcao: string;
        name_funcao:string;
        category?: string; funcoes
    }
}

interface FuncaoToGetAll {
    funcoes: {
        id_funcao:string;
        name_funcao:string;
        category?: string; funcoes
    }
}

interface FuncaoToCreate {
    name_funcao:string;
    category?:string;
}