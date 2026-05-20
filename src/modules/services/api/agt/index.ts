const AGT_CONFIG = {
    baseURL: 'https://sifphml.minfin.gov.ao',
    endpoints: {
        registarFactura: "/sigt/fe/v1/registarFactura",
    },

    username: "EKO",
    password: "eko12345",
};


export interface AgtDocumento {
    nifEmitente: string;
    nifAdquirente: string;
    numeroDocumento: string;
    dataEmissao: string;
    tipoDocumento: "FT" | "NC"| "ND";
    itens: AgtItem[];
    totais: {
        baseTributavel: number;
        iva: number;
        total: number;
    };
    hashSoftware: string;
    qrCodeData: string;
}

export interface AgtItem {
    codigo: string;
    descricao: string;
    quantidade: number;
    precoUnitario: number;
    taxaIVA: number;
    total: number;
}

export interface AgtResponse {
    success: boolean;
    message: string;
    codigoValidacao?: string;
    hashFiscal?: string;
    dataProcessamento?: string;
}


function getAuthHeader(): string {
    const {username, password} = AGT_CONFIG;
    const credentials = `${username}:${password}`;
    const encoded = btoa(credentials);
    return `Basic ${encoded}`;
}


export async function submitDocumentoToAGT(
    documento: AgtDocumento
): Promise<AgtResponse> {
    try {
        if(!AGT_CONFIG.username || !AGT_CONFIG.password) {
            console.warn("AGT : Credenciais não configuradas. Verifique AGT_CONFIG.");
            return {
                success: false,
                message: "Credenciais não configuradas."
            };
        }

        const url = `${AGT_CONFIG.baseURL}${AGT_CONFIG.endpoints.registarFactura}`;
        console.log("AGT : Enviando documento para AGT", documento.numeroDocumento);


        const response = await fetch(url, {
            method: "POST",
            headers: {
                "Authorization": getAuthHeader(),
                "Content-Type": "application/json",
                "Accept": "application/json",
            },
            body: JSON.stringify(documento),
        });

        if(!response.ok) {
            const errorData = await response.text();
            console.error("AGT : Erro na resposta da AGT", response.status, errorData);
            return {
                success: false,
                message: `Erro na resposta da AGT: ${response.status} - ${errorData}`,
            };
        }

        const data: AgtResponse = await response.json();
        console.log("AGT : Resposta da AGT recebida", data);
        return data;
    } catch (error) {
        console.error("AGT : Erro ao enviar documento para AGT", error);
        return {
            success: false,
            message: "Erro de conexão com o servidor da AGT",
        };
    }
}