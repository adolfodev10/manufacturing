import { forwardRef } from "react";
import { format } from "date-fns";
import { pt } from "date-fns/locale";
import { FaturaData } from "@/pages/faturas";

interface FaturaImprimivelProps {
  fatura: FaturaData;
  qrCodeUrl: string;
}

export const FaturaImprimivel = forwardRef<HTMLDivElement, FaturaImprimivelProps>(
  ({ fatura, qrCodeUrl }, ref) => {
    const formatCurrency = (value: number) =>
      value.toLocaleString("pt-PT", {
        style: "currency",
        currency: "AOA",
        minimumFractionDigits: 2,
      });

    const formatDate = (date: Date) =>
      format(new Date(date), "dd/MM/yyyy - HH:mm", { locale: pt });

    const formaPagamentoLabel =
      fatura.formaPagamento === "CACHE"
        ? "Dinheiro"
        : fatura.formaPagamento === "TPA"
          ? "Cartão"
          : fatura.formaPagamento === "MISTO"
            ? "Misto"
            : fatura.formaPagamento;

    return (
      <div ref={ref} style={{ width: "80mm", padding: "2mm 3mm 4mm" }}>
        <style>{`
          @media print {
            @page { size: 80mm auto; margin: 0; }
            body { margin: 0; }
          }
          .fatura-imprimivel {
            font-family: 'Courier New', 'Consolas', monospace;
            font-size: 10pt;
            line-height: 1.3;
            color: #000;
            width: 80mm;
          }
          .fatura-imprimivel .header { text-align: center; margin-bottom: 5mm; border-bottom: 1px dashed #000; padding-bottom: 3mm; }
          .fatura-imprimivel .company-name { font-size: 12px; font-weight: bold; text-transform: uppercase; }
          .fatura-imprimivel .company-info { font-size: 8px; line-height: 1.3; }
          .fatura-imprimivel .divider { border-top: 1px dashed #000; margin: 3mm 0; }
          .fatura-imprimivel .divider-double { border-top: 2px solid #000; margin: 3mm 0; }
          .fatura-imprimivel .section-title { font-weight: bold; font-size: 10px; text-align: center; margin: 3mm 0; }
          .fatura-imprimivel .info-row { display: flex; justify-content: space-between; font-size: 9px; margin: 1mm 0; }
          .fatura-imprimivel table { width: 100%; border-collapse: collapse; margin: 3mm 0; }
          .fatura-imprimivel th { font-size: 8px; font-weight: bold; border-bottom: 1px solid #000; padding: 1mm 0; text-align: left; }
          .fatura-imprimivel td { font-size: 9px; padding: 1mm 0; border-bottom: 1px dotted #ccc; }
          .fatura-imprimivel .total-row { display: flex; justify-content: space-between; font-size: 10px; margin: 1mm 0; }
          .fatura-imprimivel .total-final { font-size: 14px; font-weight: bold; margin-top: 2mm; }
          .fatura-imprimivel .footer { text-align: center; font-size: 8px; margin-top: 5mm; border-top: 1px dashed #000; padding-top: 3mm; }
          .fatura-imprimivel .qr-box { text-align: center; margin-top: 3mm; }
          .fatura-imprimivel .qr-img { width: 28mm; height: 28mm; }
        `}</style>

        <div className="fatura-imprimivel">
          <div className="header">
            <div className="company-name">{fatura.empresa.nome}</div>
            <div className="company-info">
              {fatura.empresa.endereco}
              <br />
              Tel: {fatura.empresa.telefone}
              <br />
              NIF: {fatura.empresa.nif}
            </div>
          </div>

          <div className="section-title">FACTURA RECIBO</div>
          <div className="divider-double"></div>

          <div className="info-row">
            <span><strong>Fatura nº:</strong></span>
            <span>{fatura.numero}</span>
          </div>
          <div className="info-row">
            <span><strong>Data:</strong></span>
            <span>{formatDate(fatura.dataEmissao)}</span>
          </div>

          <div className="divider"></div>

          <div className="info-row">
            <span><strong>Cliente:</strong></span>
            <span>{fatura.cliente.nome}</span>
          </div>
          {fatura.cliente.nif && (
            <div className="info-row">
              <span><strong>NIF:</strong></span>
              <span>{fatura.cliente.nif}</span>
            </div>
          )}

          <div className="divider-double"></div>

          <table>
            <thead>
              <tr>
                <th style={{ width: "40%" }}>Descrição</th>
                <th style={{ width: "10%", textAlign: "center" }}>Qtd</th>
                <th style={{ width: "25%", textAlign: "right" }}>Preço</th>
                <th style={{ width: "25%", textAlign: "right" }}>Total</th>
              </tr>
            </thead>
            <tbody>
              {fatura.itens.map((item, idx) => (
                <tr key={idx}>
                  <td style={{ textAlign: "left" }}>{item.descricao}</td>
                  <td style={{ textAlign: "center" }}>{item.quantidade}</td>
                  <td style={{ textAlign: "right" }}>{formatCurrency(item.precoUnitario)}</td>
                  <td style={{ textAlign: "right" }}>{formatCurrency(item.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="divider-double"></div>

          <div className="total-row">
            <span>Subtotal (sem IVA):</span>
            <span>{formatCurrency(fatura.totais.semImpostos)}</span>
          </div>
          <div className="total-row">
            <span>IVA (14%):</span>
            <span>{formatCurrency(fatura.totais.impostos)}</span>
          </div>
          <div className="total-row total-final">
            <span>TOTAL:</span>
            <span>{formatCurrency(fatura.totais.totalPagar)}</span>
          </div>

          <div className="divider"></div>

          <div className="info-row">
            <span><strong>Pagamento:</strong></span>
            <span>{formaPagamentoLabel}</span>
          </div>
          <div className="info-row">
            <span><strong>Operador:</strong></span>
            <span>{fatura.operador}</span>
          </div>

          {qrCodeUrl && (
            <>
              <div className="divider"></div>
              <div className="qr-box">
                <img src={qrCodeUrl} alt="QR" className="qr-img" />
                <p style={{ fontSize: "6.5pt", marginTop: "1mm" }}>
                  Consulte a autenticidade em www.agt.minfin.gov.ao
                </p>
              </div>
            </>
          )}

          <div className="footer">
            <div>Obrigado pela preferência!</div>
            <div>Volte sempre</div>
            <div style={{ marginTop: "2mm", fontSize: "7px" }}>
              Documento processado por computador
              <br />
              Válido para efeitos fiscais
            </div>
          </div>
        </div>
      </div>
    );
  },
);

FaturaImprimivel.displayName = "FaturaImprimivel";