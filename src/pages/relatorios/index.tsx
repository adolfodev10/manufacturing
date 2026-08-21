// import type { IProduct, ProductTotal } from "@/interfaces/routes/product";
// import { vendaRoutes } from "@/modules/services/api/vendas";
// import { useQuery } from "@tanstack/react-query";
// import { useState } from "react";
// import { toast } from "sonner";
// import {
//   subDays,
//   startOfDay,
//   format,
//   parseISO,
//   isWithinInterval,
//   startOfMonth,
//   endOfMonth,
//   startOfYear,
//   endOfYear,
// } from "date-fns";

import { Card, CardContent } from "@/components/ui/card";
import { DollarSign } from "lucide-react";

// interface SaftPeriod {
//   id: string;
//   periodo: string;
//   dataExportacao: string;
//   numFaturas: number;
//   total: number;
//   status: "valido" | "pendente" | "erro";
//   operador: string;
// }

// interface FaturaLocal {
//   id?: string;
//   numero: string;
//   dataEmissao: string | Date;
//   cliente: {
//     nome: string;
//     nif?: string;
//     endereco?: string;
//     telefone?: string;
//     email?: string;
//     codigoCliente?: string;
//   };
//   empresa: {
//     nome: string;
//     nif: string;
//     endereco: string;
//     telefone: string;
//     email?: string;
//   };
//   itens: {
//     codigo?: string;
//     descricao: string;
//     quantidade: number;
//     precoUnitario: number;
//     valor: number;
//     imposto: number;
//     total: number;
//     taxaIVA?: number;
//   }[];
//   totais: {
//     semImpostos: number;
//     impostos: number;
//     descontos: number;
//     totalPagar: number;
//   };
//   formaPagamento: string;
//   operador: string;
//   hashFiscal?: string;
//   qrCodeData?: string;
//   status: string;
//   statusAGT?: string;
//   observacoes?: string;
//   faturaOriginal?: string;
// }

export const Relatorios = () => {
  //   const [selectedPeriod, ] = useState<
  //     "today" | "week" | "month" | "year" | "custom"
  //   >("today");
  //   const [customStartDate, ] = useState<Date | undefined>();
  //   const [customEndDate, ] = useState<Date | undefined>();
  //   const [selectedMonth,] = useState<string>(
  //     format(new Date(), "yyyy-MM"),
  //   );
  //   const [selectedYear, ] = useState<string>(
  //     format(new Date(), "yyyy"),
  //   );

  //   const [,setIsExportingSaft] = useState(false);




  //   const { data: products } = useQuery({
  //     queryKey: ["produtos"],
  //     queryFn: async () => {
  //       const response = await vendaRoutes.getAll();
  //       return response;
  //     },
  //   });

  //   // const filterByPeriod = (items: IProduct[]) => {
  //   //   const now = new Date();
  //   //   const today = startOfDay(now);

  //   //   switch (selectedPeriod) {
  //   //     case "today": {
  //   //       return items.filter((p) => {
  //   //         const saleDate = p.created_at ? parseISO(p.created_at) : null;
  //   //         if (!saleDate) return false;
  //   //         return startOfDay(saleDate) >= today;
  //   //       });
  //   //     }
  //   //     case "week": {
  //   //       const weekAgo = subDays(now, 7);
  //   //       return items.filter((p) => {
  //   //         const saleDate = p.created_at ? parseISO(p.created_at) : null;
  //   //         if (!saleDate) return false;
  //   //         return saleDate >= weekAgo;
  //   //       });
  //   //     }
  //   //     case "month": {
  //   //       const [year, month] = selectedMonth.split("-");
  //   //       const startMonth = startOfMonth(
  //   //         new Date(parseInt(year), parseInt(month) - 1),
  //   //       );
  //   //       const endMonth = endOfMonth(
  //   //         new Date(parseInt(year), parseInt(month) - 1),
  //   //       );
  //   //       return items.filter((p) => {
  //   //         const saleDate = p.created_at ? parseISO(p.created_at) : null;
  //   //         if (!saleDate) return false;
  //   //         return saleDate >= startMonth && saleDate <= endMonth;
  //   //       });
  //   //     }
  //   //     case "year": {
  //   //       const startYear = startOfYear(new Date(parseInt(selectedYear), 0));
  //   //       const endYear = endOfYear(new Date(parseInt(selectedYear), 0));
  //   //       return items.filter((p) => {
  //   //         const saleDate = p.created_at ? parseISO(p.created_at) : null;
  //   //         if (!saleDate) return false;
  //   //         return saleDate >= startYear && saleDate <= endYear;
  //   //       });
  //   //     }
  //   //     case "custom": {
  //   //       if (customStartDate && customEndDate) {
  //   //         return items.filter((p) => {
  //   //           const saleDate = p.created_at ? parseISO(p.created_at) : null;
  //   //           if (!saleDate) return false;
  //   //           return isWithinInterval(saleDate, {
  //   //             start: startOfDay(customStartDate),
  //   //             end: startOfDay(customEndDate),
  //   //           });
  //   //         });
  //   //       }
  //   //       return items;
  //   //     }
  //   //     default:
  //   //       return items;
  //   //   }
  //   // };

  //   const getFaturasFiltradas = (): FaturaLocal[] => {
  //     const faturas: FaturaLocal[] = JSON.parse(
  //       localStorage.getItem("invoices") || "[]",
  //     );
  //     const now = new Date();
  //     const today = startOfDay(now);

  //     return faturas.filter((f) => {
  //       const dataFatura = new Date(f.dataEmissao);

  //       switch (selectedPeriod) {
  //         case "today":
  //           return startOfDay(dataFatura) >= today;
  //         case "week":
  //           return dataFatura >= subDays(now, 7);
  //         case "month": {
  //           const [year, month] = selectedMonth.split("-");
  //           const start = startOfMonth(
  //             new Date(parseInt(year), parseInt(month) - 1),
  //           );
  //           const end = endOfMonth(new Date(parseInt(year), parseInt(month) - 1));
  //           return dataFatura >= start && dataFatura <= end;
  //         }
  //         case "year": {
  //           const start = startOfYear(new Date(parseInt(selectedYear), 0));
  //           const end = endOfYear(new Date(parseInt(selectedYear), 0));
  //           return dataFatura >= start && dataFatura <= end;
  //         }
  //         case "custom":
  //           if (customStartDate && customEndDate) {
  //             return isWithinInterval(dataFatura, {
  //               start: startOfDay(customStartDate),
  //               end: startOfDay(customEndDate),
  //             });
  //           }
  //           return true;
  //         default:
  //           return true;
  //       }
  //     });
  //   };

  //   // const groupProductsByDate = (items: IProduct[]) => {
  //   //   return items.reduce((acc: Record<string, IProduct[]>, item) => {
  //   //     const dateKey = item.created_at
  //   //       ? format(parseISO(item.created_at), "yyyy-MM-dd")
  //   //       : "data-desconhecida";
  //   //     if (!acc[dateKey]) {
  //   //       acc[dateKey] = [];
  //   //     }
  //   //     acc[dateKey].push(item);
  //   //     return acc;
  //   //   }, {});
  //   // };

  //   // const getSaftHistory = (): SaftPeriod[] => {
  //   //   const saftList: SaftPeriod[] = [];
  //   //   for (let i = 0; i < localStorage.length; i++) {
  //   //     const key = localStorage.key(i);
  //   //     if (key && key.startsWith("saft-")) {
  //   //       try {
  //   //         const saftData = JSON.parse(localStorage.getItem(key) || "{}");
  //   //         saftList.push(saftData);
  //   //       } catch {
  //   //       }
  //   //     }
  //   //   }
  //   //   return saftList.sort(
  //   //     (a, b) =>
  //   //       new Date(b.dataExportacao).getTime() -
  //   //       new Date(a.dataExportacao).getTime(),
  //   //   );
  //   // };

  //   const generateSaftXML = (faturas: FaturaLocal[], periodo: string): string => {
  //     if (!periodo) periodo = "Período Desconecido";

  //     const now = new Date();

  //     const EMPRESA = {
  //       nif: "5003862524",
  //       nome: "EKO - COMÉRCIO GERAL (SU), LDA",
  //       endereco: "Rua Bairro Tala Hady, Nº A, Município do Cazenga",
  //       cidade: "LUANDA",
  //       pais: "AOA",
  //       software: "EKO",
  //       versao: "1.0.0",
  //     };

  //     const totalGeral = faturas.reduce(
  //       (acc, f) => acc + (f.totais?.totalPagar || 0),
  //       0,
  //     );

  //     const clientesUnicos = faturas.filter(
  //       (f, i, arr) =>
  //         arr.findIndex((x) => x.cliente?.nif === f.cliente?.nif) === i,
  //     );

  //     const todosItens = faturas.flatMap((f) => f.itens || []);
  //     const produtosUnicos = todosItens.filter(
  //       (item, i, arr) => arr.findIndex((x) => x.codigo === item.codigo) === i,
  //     );

  //     const xmlContent = `<?xml version="1.0" encoding="UTF-8"?>
  // <AuditFile xmlns="urn:OECD:StandardAuditFile-Tax:AO_1.04_01">
  //   <Header>
  //     <AuditFileVersion>1.04_01</AuditFileVersion>
  //     <CompanyID>${EMPRESA.nif}</CompanyID>
  //     <TaxRegistrationNumber>${EMPRESA.nif}</TaxRegistrationNumber>
  //     <TaxAccountingBasis>F</TaxAccountingBasis>
  //     <CompanyName>${EMPRESA.nome}</CompanyName>
  //     <CompanyAddress>
  //       <AddressDetail>${EMPRESA.endereco}</AddressDetail>
  //       <City>${EMPRESA.cidade}</City>
  //       <Country>${EMPRESA.pais}</Country>
  //     </CompanyAddress>
  //     <FiscalYear>${format(now, "yyyy")}</FiscalYear>
  //     <StartDate>${format(now, "yyyy-MM-dd")}</StartDate>
  //     <EndDate>${format(now, "yyyy-MM-dd")}</EndDate>
  //     <CurrencyCode>AOA</CurrencyCode>
  //     <DateCreated>${now.toISOString()}</DateCreated>
  //     <TaxEntity>Global</TaxEntity>
  //     <ProductCompanyTaxID>${EMPRESA.nif}</ProductCompanyTaxID>
  //     <SoftwareCertificateNumber>0</SoftwareCertificateNumber>
  //     <ApplicationID>${EMPRESA.software}</ApplicationID>
  //     <Version>${EMPRESA.versao}</Version>
  //   </Header>
  //   <MasterFiles>
  //     <GeneralLedger>
  //       <TaxonomyReference>0</TaxonomyReference>
  //     </GeneralLedger>
  //     <Customer>
  //       ${clientesUnicos
  //         .map(
  //           (f, idx) => `
  //       <CustomerFile key={cust-${idx}}>
  //         <CustomerID>${f.cliente?.codigoCliente || f.cliente?.nif || "999999999"}</CustomerID>
  //         <AccountID>0</AccountID>
  //         <CustomerTaxID>${f.cliente?.nif || "999999999"}</CustomerTaxID>
  //         <CompanyName>${f.cliente?.nome || "Consumidor Final"}</CompanyName>
  //         <BillingAddress>
  //           <AddressDetail>${f.cliente?.endereco || EMPRESA.endereco}</AddressDetail>
  //           <City>${EMPRESA.cidade}</City>
  //           <Country>${EMPRESA.pais}</Country>
  //         </BillingAddress>
  //         <SelfBillingIndicator>0</SelfBillingIndicator>
  //       </CustomerFile>`,
  //         )
  //         .join("")}
  //     </Customer>
  //     <Product>
  //       ${produtosUnicos
  //         .map(
  //           (item, idx) => `
  //       <ProductFile key={prod-${idx}}>
  //         <ProductCode>${item.codigo || "SEM_CODIGO"}</ProductCode>
  //         <ProductDescription>${item.descricao || "Sem descrição"}</ProductDescription>
  //         <ProductNumberCode>${item.codigo || "SEM_CODIGO"}</ProductNumberCode>
  //       </ProductFile>`,
  //         )
  //         .join("")}
  //     </Product>
  //   </MasterFiles>
  //   <SourceDocuments>
  //     <SalesInvoices>
  //       <NumberOfEntries>${faturas.length}</NumberOfEntries>
  //       <TotalDebit>${totalGeral.toFixed(2)}</TotalDebit>
  //       <TotalCredit>0.00</TotalCredit>
  //       ${faturas
  //         .map(
  //           (fatura) => `
  //       <Invoice>
  //         <InvoiceNo>${fatura.numero || `FAC/${Date.now()}`}</InvoiceNo>
  //         <DocumentStatus>
  //           <InvoiceStatus>${fatura.status === "CANCELADA" ? "A" : "N"}</InvoiceStatus>
  //           <InvoiceStatusDate>${fatura.dataEmissao || now.toISOString()}</InvoiceStatusDate>
  //         </DocumentStatus>
  //         <Hash>${fatura.hashFiscal || "SEM_HASH"}</Hash>
  //         <InvoiceDate>${fatura.dataEmissao || now.toISOString()}</InvoiceDate>
  //         <InvoiceType>${fatura.numero?.startsWith("NC ") ? "NC" : "FT"}</InvoiceType>
  //         <SpecialRegimes>
  //           <SelfBillingIndicator>0</SelfBillingIndicator>
  //         </SpecialRegimes>
  //         <CustomerID>${fatura.cliente?.codigoCliente || fatura.cliente?.nif || "999999999"}</CustomerID>
  //         ${(fatura.itens || [])
  //               .map(
  //                 (item, idx) => `
  //         <Line>
  //           <LineNumber>${idx + 1}</LineNumber>
  //           <ProductCode>${item.codigo || "SEM_CODIGO"}</ProductCode>
  //           <ProductDescription>${item.descricao || "Sem descrição"}</ProductDescription>
  //           <Quantity>${item.quantidade || 1}</Quantity>
  //           <UnitOfMeasure>UN</UnitOfMeasure>
  //           <UnitPrice>${(item.precoUnitario || 0).toFixed(2)}</UnitPrice>
  //           <TaxPointDate>${fatura.dataEmissao || now.toISOString()}</TaxPointDate>
  //           <Description>${item.descricao || "Sem descrição"}</Description>
  //           <CreditAmount>0.00</CreditAmount>
  //           <Tax>
  //             <TaxType>IVA</TaxType>
  //             <TaxCountryRegion>${EMPRESA.pais}</TaxCountryRegion>
  //             <TaxPercentage>${(item.taxaIVA || 14).toFixed(2)}</TaxPercentage>
  //           </Tax>
  //           <TaxExemptionReason>${(item.taxaIVA || 14) === 0 ? "Isento" : "N/A"}</TaxExemptionReason>
  //           <SettlementAmount>${(item.total || 0).toFixed(2)}</SettlementAmount>
  //         </Line>`,
  //               )
  //               .join("")}
  //         <DocumentTotals>
  //           <TaxPayable>${(fatura.totais?.impostos || 0).toFixed(2)}</TaxPayable>
  //           <NetTotal>${(fatura.totais?.semImpostos || 0).toFixed(2)}</NetTotal>
  //           <GrossTotal>${(fatura.totais?.totalPagar || 0).toFixed(2)}</GrossTotal>
  //         </DocumentTotals>
  //       </Invoice>`,
  //         )
  //         .join("")}
  //     </SalesInvoices>
  //   </SourceDocuments>
  // </AuditFile>`;

  //     return xmlContent;
  //   };

  //   // const handleExportSAFT = async () => {
  //   //   const faturasFiltradas = getFaturasFiltradas();

  //   //   if (!faturasFiltradas || faturasFiltradas.length === 0) {
  //   //     toast.error("Sem faturas para exportar SAF-T neste período");
  //   //     return;
  //   //   }

  //   //   setIsExportingSaft(true);

  //   //   try {
  //   //     let periodoTexto = "";
  //   //     switch (selectedPeriod) {
  //   //       case "today":
  //   //         periodoTexto = `Diário - ${format(new Date(), "dd/MM/yyyy")}`;
  //   //         break;
  //   //       case "week":
  //   //         periodoTexto = `Semanal - ${format(subDays(new Date(), 7), "dd/MM")} a ${format(new Date(), "dd/MM/yyyy")}`;
  //   //         break;
  //   //       case "month":
  //   //         periodoTexto = `Mensal - ${format(parseISO(`${selectedMonth}-01`), "MM/yyyy")}`;
  //   //         break;
  //   //       case "year":
  //   //         periodoTexto = `Anual - ${selectedYear}`;
  //   //         break;
  //   //       case "custom":
  //   //         periodoTexto = `Personalizado - ${customStartDate ? format(customStartDate, "dd/MM") : "??"} a ${customEndDate ? format(customEndDate, "dd/MM/yyyy") : "??"}`;
  //   //         break;
  //   //     }

  //   //     const xmlContent = generateSaftXML(faturasFiltradas, periodoTexto);

  //   //     const totalGeral = faturasFiltradas.reduce(
  //   //       (acc, f) => acc + (f.totais?.totalPagar || 0),
  //   //       0,
  //   //     );

  //   //     const saftRecord: SaftPeriod = {
  //   //       id: `saft-${Date.now()}`,
  //   //       periodo: periodoTexto,
  //   //       dataExportacao: new Date().toISOString(),
  //   //       numFaturas: faturasFiltradas.length,
  //   //       total: totalGeral,
  //   //       status: "valido",
  //   //       operador: faturasFiltradas[0]?.operador || "Sistema",
  //   //     };

  //   //     localStorage.setItem(saftRecord.id, JSON.stringify(saftRecord));

  //   //     const blob = new Blob([xmlContent], { type: "application/xml" });
  //   //     const url = URL.createObjectURL(blob);
  //   //     const a = document.createElement("a");
  //   //     a.href = url;
  //   //     a.download = `SAFT_${format(new Date(), "yyyyMMdd_HHmmss")}.xml`;
  //   //     document.body.appendChild(a);
  //   //     a.click();
  //   //     document.body.removeChild(a);
  //   //     URL.revokeObjectURL(url);

  //   //     toast.success(`SAF-T exportado com ${faturasFiltradas.length} faturas!`);
  //   //   } catch (error) {
  //   //     toast.error("Erro ao exportar SAF-T");
  //   //   } finally {
  //   //     setIsExportingSaft(false);
  //   //   }
  //   // };

  //   // const handlePrintPDF = () => {
  //   //   if (!products || products.length === 0) {
  //   //     toast.error("Sem relatório disponível");
  //   //     return;
  //   //   }

  //   //   const total = products.reduce((acc: number, p: ProductTotal) => {
  //   //     const price: number = parseFloat(p.price) ?? 0;
  //   //     const quantity: number = parseFloat(p.quantity) ?? 0;
  //   //     return acc + price * quantity;
  //   //   }, 0);

  //   //   try {

  //   //     const printContent = generateThermalPrintContent();
  //   //     const iframe = document.createElement("iframe");
  //   //     iframe.style.cssText = "positon:absolute; width:0; height:0;border:nome;";
  //   //     document.body.appendChild(iframe);

  //   //     const iframeDoc = iframe.contentWindow?.document;

  //   //     if (iframeDoc) {
  //   //       iframeDoc.open();
  //   //       iframeDoc.write(printContent);
  //   //       iframeDoc.close();

  //   //       setTimeout(() => {

  //   //         iframe.contentWindow?.focus();
  //   //         iframe.contentWindow?.print();

  //   //         setTimeout(() => {
  //   //           document.body.removeChild(iframe);
  //   //           toast.success("Relatório enviado para a impressão!")
  //   //         }, 1000);
  //   //       }, 500)
  //   //     }

  //   //   } catch {
  //   //     toast.error("Erro ao imprimir relatório!")
  //   //   }
  //   // };

  //   const generateThermalPrintContent = () => {

  //     const faturasFiltradas = getFaturasFiltradas();

  //     if (!faturasFiltradas || faturasFiltradas.length === 0) {
  //       toast.error("Sem faturas para exportar SAF-T neste período");
  //       return;
  //     }

  //     try {
  //       let periodoTexto = "";
  //       switch (selectedPeriod) {
  //         case "today":
  //           periodoTexto = `Diário - ${format(new Date(), "dd/MM/yyyy")}`;
  //           break;
  //         case "week":
  //           periodoTexto = `Semanal - ${format(subDays(new Date(), 7), "dd/MM")} a ${format(new Date(), "dd/MM/yyyy")}`;
  //           break;
  //         case "month":
  //           periodoTexto = `Mensal - ${format(parseISO(`${selectedMonth}-01`), "MM/yyyy")}`;
  //           break;
  //         case "year":
  //           periodoTexto = `Anual - ${selectedYear}`;
  //           break;
  //         case "custom":
  //           periodoTexto = `Personalizado - ${customStartDate ? format(customStartDate, "dd/MM") : "??"} a ${customEndDate ? format(customEndDate, "dd/MM/yyyy") : "??"}`;
  //           break;
  //       }

  //       const xmlContent = generateSaftXML(faturasFiltradas, periodoTexto);

  //       const totalGeral = faturasFiltradas.reduce(
  //         (acc, f) => acc + (f.totais?.totalPagar || 0),
  //         0,
  //       );

  //       const saftRecord: SaftPeriod = {
  //         id: `saft-${Date.now()}`,
  //         periodo: periodoTexto,
  //         dataExportacao: new Date().toISOString(),
  //         numFaturas: faturasFiltradas.length,
  //         total: totalGeral,
  //         status: "valido",
  //         operador: faturasFiltradas[0]?.operador || "Sistema",
  //       };

  //       localStorage.setItem(saftRecord.id, JSON.stringify(saftRecord));

  //       const blob = new Blob([xmlContent], { type: "application/xml" });
  //       const url = URL.createObjectURL(blob);
  //       const a = document.createElement("a");
  //       a.href = url;
  //       a.download = `SAFT_${format(new Date(), "yyyyMMdd_HHmmss")}.xml`;
  //       document.body.appendChild(a);
  //       a.click();
  //       document.body.removeChild(a);
  //       URL.revokeObjectURL(url);

  //       toast.success(`SAF-T exportado com ${faturasFiltradas.length} faturas!`);
  //     } catch (error) {
  //       toast.error("Erro ao exportar SAF-T");
  //     } finally {
  //       setIsExportingSaft(false);
  //     }
  //   };

  //   return `     <html>
  //         <head>
  //           <title>Relatório de Vendas</title>
  //           <style>
  //             body { font-family: Arial, sans-serif; padding: 20px; }
  //             h2 { color: #333; border-bottom: 2px solid #8b5cf6; padding-bottom: 10px; }
  //             table { width: 100%; border-collapse: collapse; margin-top: 20px; }
  //             th, td { border: 1px solid #ddd; padding: 10px; font-size: 12px; }
  //             #acao { display:none; }
  //             th { background-color: #f8f9fa; font-weight: 600; }
  //             .total-container { 
  //               margin-top: 30px; 
  //               padding: 15px; 
  //               background-color: #f8f9fa; 
  //               border-radius: 8px; 
  //               font-size: 16px; 
  //               font-weight: bold; 
  //               text-align: right;
  //             }
  //             .date-group { 
  //               margin-top: 20px; 
  //               padding: 10px; 
  //               background-color: #f3f4f6; 
  //               border-radius: 6px; 
  //             }
  //           </style>
  //         </head>
  //         <body>
  //           <h2>Relatório de Vendas</h2>
  //           <!--<p>Período: ${"periodoTexto"}</p> -->
  //           <p>Data de emissão: ${format(new Date(), "dd/MM/yyyy")} às ${format(new Date(), "HH:mm:ss")}</p>
  //           ${"content"}
  //           <div class="total-container">
  //   //            Total: ${"total".toLocaleString
  //   // (
  //   // "pt-PT","{
  //   //   style: "currency",
  //   //   currency: "AOA",
  //   // })}
  //           // </div>
  //         // </body>
  //         // </html>`;
  // };

  // // const filteredProducts = products ? filterByPeriod(products) : [];
  // // const grouped = filteredProducts ? groupProductsByDate(filteredProducts) : {};

  // // const totalVendas = filteredProducts?.length || 0;
  // // const totalReceita =
  // //   filteredProducts?.reduce((acc: number, p: ProductTotal) => {
  // //     return acc + (parseFloat(p.price) || 0) * (parseFloat(p.quantity) || 0);
  // //   }, 0) || 0;

  // // const totalItens =
  // //   filteredProducts?.reduce((acc: number, p: ProductTotal) => {
  // //     return acc + (parseFloat(p.quantity) || 0);
  // //   }, 0) || 0;

  // // const currentYear = new Date().getFullYear();
  // // const years = Array.from({ length: 5 }, (_, i) =>
  // //   (currentYear - i).toString(),
  // // );

  // // const months = [
  // //   "Janeiro",
  // //   "Fevereiro",
  // //   "Março",
  // //   "Abril",
  // //   "Maio",
  // //   "Junho",
  // //   "Julho",
  // //   "Agosto",
  // //   "Setembro",
  // //   "Outubro",
  // //   "Novembro",
  // //   "Dezembro",
  // // ];
  // // const activeMainTab = ""

  // // const saftHistory = getSaftHistory();
  // // const totalFaturasSaft = faturasParaSaft.length;
  // // const totalValorSaft = faturasParaSaft.reduce(
  // //   (acc, f) => acc + (f.totais?.totalPagar || 0),
  // //   0,
  // // );

  // // const getOperadorNome = (venda: IProduct): string => {
  // //   if ((venda as any)?.user?.name) {
  // //     return (venda as any).user.name;
  // //   }
  // //   if ((venda as any)?.operador_nome) {
  // //     return (venda as any).operador_nome;
  // //   }
  // //   if ((venda as any)?.operador) {
  // //     return (venda as any).operador;
  // //   }
  // //   if ((venda as any)?.operador_id) {
  // //     const operadorId = (venda as any).operador_id;
  // //     try {
  // //       const userData = localStorage.getItem("user-${"operadorId}`);"
  // //       if (userData) {
  // //         const user = JSON.parse(userData);
  // //         return user.name || operadorId;
  // //       }
  // //     } catch {
  // //     }
  // //     return operadorId;
  // //   }
  // //   return "Sistema";
  // };

  // const [isLoading,] = useState(false);

  // if (isLoading) {
  //   return (
  //     <div className="flex items-center justify-center h-64">
  //       <LoaderCircle className="h-8 w-8 animate-spin text-violet-600" />
  //     </div>
  //   );
  // }

  return (
    //   <div className="space-y-6 p-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
    //     <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
    //       <div>
    //         <h1 className="text-2xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">
    //           Relatórios
    //         </h1>
    //         <p className="text-sm text-gray-600 mt-1">
    //           Visualize vendas e exporte arquivos fiscais SAF-T
    //         </p>
    //       </div>
    //       <div className="flex gap-2">
    //         {activeMainTab === "relatorios" && filteredProducts.length > 0 && (
    //           <Button
    //             onClick={handlePrintPDF}
    //             className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700"
    //           >
    //             <Printer className="w-4 h-4 mr-2" />
    //             Imprimir Relatório
    //           </Button>
    //         )}
    //         {activeMainTab === "saft" && (
    //           <Button
    //             onClick={handleExportSAFT}
    //             disabled={isExportingSaft}
    //             className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
    //           >
    //             {isExportingSaft ? (
    //               <LoaderCircle className="w-4 h-4 mr-2 animate-spin" />
    //             ) : (
    //               <FileText className="w-4 h-4 mr-2" />
    //             )}
    //             Exportar SAF-T
    //           </Button>
    //         )}
    //       </div>
    //     </div>

    //     <Tabs
    //       value={activeMainTab}
    //       onValueChange={(v) => setActiveMainTab(v as any)}
    //     >
    //       <TabsList className="grid grid-cols-2 w-full max-w-md">
    //         <TabsTrigger value="relatorios">
    //           <BarChart3 className="w-4 h-4 mr-2" />
    //           Relatórios de Vendas
    //         </TabsTrigger>
    //         <TabsTrigger value="saft">
    //           <FileText className="w-4 h-4 mr-2" />
    //           SAF-T Fiscal
    //         </TabsTrigger>
    //       </TabsList>
    //     </Tabs>

    //     {activeMainTab === "relatorios" && (
    //       <>
    //         <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
    //           <Card className="border-0 shadow-sm bg-gradient-to-br from-white to-violet-50">
    //             <CardContent className="p-4">
    //               <div className="flex items-center justify-between">
    //                 <div>
    //                   <p className="text-xs text-gray-600">Total de Vendas</p>
    //                   <p className="text-2xl font-bold text-violet-700">
    //                     {totalVendas}
    //                   </p>
    //                 </div>
    //                 <div className="p-2 bg-violet-100 rounded-lg">
    //                   <ShoppingBag className="w-5 h-5 text-violet-600" />
    //                 </div>
    //               </div>
    //             </CardContent>
    //           </Card>

    <Card className="border-0 shadow-sm bg-gradient-to-br from-white to-green-50">
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-600">Receita Total</p>
            <p className="text-2xl font-bold text-green-700">
              {/* {totalReceita.toLocaleString("pt-PT", {
                       style: "currency",
                       currency: "AOA",
                       maximumFractionDigits: 0,
                     })} */}
            </p>
          </div>
          <div className="p-2 bg-green-100 rounded-lg">
            <DollarSign className="w-5 h-5 text-green-600" />
          </div>
        </div>
      </CardContent>
    </Card>

    //           <Card className="border-0 shadow-sm bg-gradient-to-br from-white to-blue-50">
    //             <CardContent className="p-4">
    //               <div className="flex items-center justify-between">
    //                 <div>
    //                   <p className="text-xs text-gray-600">Itens Vendidos</p>
    //                   <p className="text-2xl font-bold text-blue-700">
    //                     {totalItens}
    //                   </p>
    //                 </div>
    //                 <div className="p-2 bg-blue-100 rounded-lg">
    //                   <Package className="w-5 h-5 text-blue-600" />
    //                 </div>
    //               </div>
    //             </CardContent>
    //           </Card>
    //         </div>

    //         <Card className="border-0 shadow-sm">
    //           <CardContent className="p-4">
    //             <div className="space-y-4">
    //               <Tabs
    //                 value={selectedPeriod}
    //                 onValueChange={(v: string) => setSelectedPeriod(v as any)}
    //               >
    //                 <TabsList className="grid grid-cols-5 w-full">
    //                   <TabsTrigger value="today" className="text-xs">
    //                     <Calendar className="w-3 h-3 mr-2" />
    //                     Hoje
    //                   </TabsTrigger>
    //                   <TabsTrigger value="week" className="text-xs">
    //                     <Calendar className="w-3 h-3 mr-2" />
    //                     Semana
    //                   </TabsTrigger>
    //                   <TabsTrigger value="month" className="text-xs">
    //                     <Calendar className="w-3 h-3 mr-2" />
    //                     Mês
    //                   </TabsTrigger>
    //                   <TabsTrigger value="year" className="text-xs">
    //                     <Calendar className="w-3 h-3 mr-2" />
    //                     Ano
    //                   </TabsTrigger>
    //                   <TabsTrigger value="custom" className="text-xs">
    //                     <Calendar className="w-3 h-3 mr-2" />
    //                     Personalizado
    //                   </TabsTrigger>
    //                 </TabsList>
    //               </Tabs>

    //               {selectedPeriod === "month" && (
    //                 <div className="flex gap-2">
    //                   <Select
    //                     value={selectedMonth}
    //                     onValueChange={setSelectedMonth}
    //                   >
    //                     <SelectTrigger className="w-full">
    //                       <SelectValue placeholder="Selecione o mês" />
    //                     </SelectTrigger>
    //                     <SelectContent>
    //                       {months.map((month, index) => (
    //                         <SelectItem
    //                           key={month}
    //                           value={`${currentYear}-${String(index + 1).padStart(2, "0")}`}
    //                         >
    //                           {month} {currentYear}
    //                         </SelectItem>
    //                       ))}
    //                     </SelectContent>
    //                   </Select>
    //                 </div>
    //               )}

    //               {selectedPeriod === "year" && (
    //                 <div className="flex gap-2">
    //                   <Select
    //                     value={selectedYear}
    //                     onValueChange={setSelectedYear}
    //                   >
    //                     <SelectTrigger className="w-full">
    //                       <SelectValue placeholder="Selecione o ano" />
    //                     </SelectTrigger>
    //                     <SelectContent>
    //                       {years.map((year) => (
    //                         <SelectItem key={year} value={year}>
    //                           {year}
    //                         </SelectItem>
    //                       ))}
    //                     </SelectContent>
    //                   </Select>
    //                 </div>
    //               )}

    //               {selectedPeriod === "custom" && (
    //                 <div className="flex gap-2">
    //                   <DatePicker
    //                     date={customStartDate}
    //                     setDate={setCustomStartDate}
    //                     placeholder="Data inicial"
    //                   />
    //                   <DatePicker
    //                     date={customEndDate}
    //                     setDate={setCustomEndDate}
    //                     placeholder="Data final"
    //                   />
    //                 </div>
    //               )}

    //               <div className="relative">
    //                 <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
    //                 <Input
    //                   placeholder="Pesquisar produtos..."
    //                   value={searchTerm}
    //                   onChange={(e) => setSearchTerm(e.target.value)}
    //                   className="pl-10 border-0 shadow-sm bg-white focus-visible:ring-violet-500"
    //                 />
    //               </div>
    //             </div>
    //           </CardContent>
    //         </Card>

    //         {filteredProducts.length === 0 ? (
    //           <Card className="border-0 shadow-lg">
    //             <CardContent className="p-12">
    //               <div className="flex flex-col items-center text-center">
    //                 <div className="p-4 bg-gray-100 rounded-full mb-4">
    //                   <BarChart3 className="w-12 h-12 text-gray-400" />
    //                 </div>
    //                 <h3 className="text-lg font-semibold text-gray-900 mb-2">
    //                   Nenhum relatório disponível
    //                 </h3>
    //                 <p className="text-sm text-gray-500 max-w-md">
    //                   {selectedPeriod === "today"
    //                     ? "Nenhuma venda registrada hoje."
    //                     : selectedPeriod === "week"
    //                       ? "Nenhuma venda registrada nos últimos 7 dias."
    //                       : selectedPeriod === "month"
    //                         ? `Nenhuma venda registrada em ${months[parseInt(selectedMonth.split("-")[1]) - 1]}.`
    //                         : selectedPeriod === "year"
    //                           ? `Nenhuma venda registrada em ${selectedYear}.`
    //                           : "Nenhuma venda registrada no período selecionado."}
    //                 </p>
    //               </div>
    //             </CardContent>
    //           </Card>
    //         ) : (
    //           <div ref={printRef} className="space-y-6">
    //             {Object.entries(grouped)
    //               .filter(([_, group]) => {
    //                 if (!searchTerm) return true;
    //                 return group.some((p) =>
    //                   p?.name_product
    //                     ?.toLowerCase()
    //                     .includes(searchTerm.toLowerCase()),
    //                 );
    //               })
    //               .map(([date, group]) => {
    //                 const filteredGroup = group.filter((p) =>
    //                   p?.name_product
    //                     ?.toLowerCase()
    //                     .includes(searchTerm.toLowerCase()),
    //                 );

    //                 if (searchTerm && filteredGroup.length === 0) return null;

    //                 const groupTotal = group.reduce((acc, p) => {
    //                   return (
    //                     acc +
    //                     (parseFloat(p.price) || 0) * (parseFloat(p.quantity) || 0)
    //                   );
    //                 }, 0);

    //                 const isToday = date === format(new Date(), "yyyy-MM-dd");

    //                 return (
    //                   <Card
    //                     key={`group-${date}`}
    //                     className="border-0 shadow-lg overflow-hidden"
    //                   >
    //                     <CardHeader className="bg-gradient-to-r from-violet-50 to-purple-50 border-b">
    //                       <div className="flex items-center justify-between">
    //                         <div className="flex items-center gap-2">
    //                           <Calendar className="w-5 h-5 text-violet-600" />
    //                           <CardTitle className="text-lg">
    //                             {isToday
    //                               ? "Hoje"
    //                               : getFormattedDate(parseISO(date))}
    //                           </CardTitle>
    //                           {isToday && (
    //                             <Badge className="bg-violet-100 text-violet-700 border-0">
    //                               <Sparkles className="w-3 h-3 mr-1" />
    //                               Atual
    //                             </Badge>
    //                           )}
    //                         </div>
    //                         <Badge className="bg-green-100 text-green-700 border-0 text-sm px-3 py-1">
    //                           {group.length}{" "}
    //                           {group.length === 1 ? "venda" : "vendas"} •{" "}
    //                           {groupTotal.toLocaleString("pt-PT", {
    //                             style: "currency",
    //                             currency: "AOA",
    //                           })}
    //                         </Badge>
    //                       </div>
    //                     </CardHeader>
    //                     <CardContent className="p-0">
    //                       <Table>
    //                         <TableHeader className="bg-gray-50">
    //                           <TableRow>
    //                             <TableHead className="text-xs font-semibold text-gray-600">
    //                               Operador
    //                             </TableHead>
    //                             <TableHead className="text-xs font-semibold text-gray-600">
    //                               Produto
    //                             </TableHead>
    //                             <TableHead className="text-xs font-semibold text-gray-600">
    //                               Categoria
    //                             </TableHead>
    //                             <TableHead className="text-xs font-semibold text-gray-600">
    //                               Preço
    //                             </TableHead>
    //                             <TableHead className="text-xs font-semibold text-gray-600">
    //                               Qtd
    //                             </TableHead>
    //                             <TableHead className="text-xs font-semibold text-gray-600">
    //                               Expiração
    //                             </TableHead>
    //                             <TableHead className="text-xs font-semibold text-gray-600">
    //                               Vendido em
    //                             </TableHead>
    //                           </TableRow>
    //                         </TableHeader>
    //                         <TableBody>
    //                           {filteredGroup.map((p) => {
    //                             const operadorNome = getOperadorNome(p);

    //                             return (
    //                               <TableRow
    //                                 key={p.id_product || p.id}
    //                                 className="hover:bg-gray-50 transition-colors"
    //                               >
    //                                 <TableCell>
    //                                   <div className="flex items-center gap-2">
    //                                     <div className="p-1 bg-violet-100 rounded">
    //                                       <User className="w-3 h-3 text-violet-600" />
    //                                     </div>
    //                                     <span className="font-medium text-sm">
    //                                       {operadorNome}
    //                                     </span>
    //                                   </div>
    //                                 </TableCell>
    //                                 <TableCell>
    //                                   <div className="flex items-center gap-2">
    //                                     <div className="p-1 bg-violet-100 rounded">
    //                                       <Package className="w-3 h-3 text-violet-600" />
    //                                     </div>
    //                                     <span className="font-medium">
    //                                       {p.name_product}
    //                                     </span>
    //                                   </div>
    //                                 </TableCell>
    //                                 <TableCell>
    //                                   <Badge
    //                                     variant="outline"
    //                                     className="bg-gray-50"
    //                                   >
    //                                     {p.category}
    //                                   </Badge>
    //                                 </TableCell>
    //                                 <TableCell className="font-medium">
    //                                   {parseFloat(p.price).toLocaleString("pt-PT", {
    //                                     style: "currency",
    //                                     currency: "AOA",
    //                                   })}
    //                                 </TableCell>
    //                                 <TableCell>
    //                                   <Badge
    //                                     variant="outline"
    //                                     className="bg-gray-50"
    //                                   >
    //                                     {p.quantity}
    //                                   </Badge>
    //                                 </TableCell>
    //                                 <TableCell>
    //                                   <div className="flex items-center gap-1 text-sm text-gray-600">
    //                                     <Calendar className="w-3 h-3" />
    //                                     {p.date_validate
    //                                       ? getFormattedDate(p.date_validate)
    //                                       : "-"}
    //                                   </div>
    //                                 </TableCell>
    //                                 <TableCell>
    //                                   <div className="flex items-center gap-1 text-sm text-gray-600">
    //                                     <Clock className="w-3 h-3" />
    //                                     {p.created_at
    //                                       ? getDateTime(p.created_at)
    //                                       : "-"}
    //                                   </div>
    //                                 </TableCell>
    //                               </TableRow>
    //                             );
    //                           })}
    //                         </TableBody>
    //                       </Table>
    //                     </CardContent>
    //                   </Card>
    //                 );
    //               })}
    //           </div>
    //         )}

    //         {filteredProducts.length > 0 && (
    //           <Card className="border-0 shadow-lg bg-gradient-to-br from-violet-600 to-purple-600 text-white">
    //             <CardContent className="p-6">
    //               <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
    //                 <div className="space-y-1">
    //                   <p className="text-sm text-violet-100">Total de Vendas</p>
    //                   <p className="text-2xl font-bold">{totalVendas}</p>
    //                   <p className="text-xs text-violet-200">
    //                     {selectedPeriod === "today"
    //                       ? "hoje"
    //                       : selectedPeriod === "week"
    //                         ? "nos últimos 7 dias"
    //                         : selectedPeriod === "month"
    //                           ? `em ${months[parseInt(selectedMonth.split("-")[1]) - 1]}`
    //                           : selectedPeriod === "year"
    //                             ? `em ${selectedYear}`
    //                             : "no período selecionado"}
    //                   </p>
    //                 </div>
    //                 <div className="space-y-1">
    //                   <p className="text-sm text-violet-100">Receita Total</p>
    //                   <p className="text-2xl font-bold">
    //                     {totalReceita.toLocaleString("pt-PT", {
    //                       style: "currency",
    //                       currency: "AOA",
    //                       maximumFractionDigits: 0,
    //                     })}
    //                   </p>
    //                 </div>
    //                 <div className="space-y-1">
    //                   <p className="text-sm text-violet-100">Média por Venda</p>
    //                   <p className="text-2xl font-bold">
    //                     {(totalReceita / totalVendas || 0).toLocaleString(
    //                       "pt-PT",
    //                       {
    //                         style: "currency",
    //                         currency: "AOA",
    //                         maximumFractionDigits: 0,
    //                       },
    //                     )}
    //                   </p>
    //                 </div>
    //               </div>
    //             </CardContent>
    //           </Card>
    //         )}
    //       </>
    //     )}

    //     {activeMainTab === "saft" && (
    //       <div className="space-y-6">
    //         <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
    //           <Card className="border-0 shadow-lg bg-gradient-to-r from-violet-600 to-purple-600 text-white">
    //             <CardContent className="p-4">
    //               <div className="flex items-center justify-between">
    //                 <div>
    //                   <p className="text-sm text-white/80">Total Exportações</p>
    //                   <p className="text-2xl font-bold">{saftHistory.length}</p>
    //                 </div>
    //                 <FileText className="w-8 h-8 text-white/60" />
    //               </div>
    //             </CardContent>
    //           </Card>
    //           <Card className="border-0 shadow-lg bg-gradient-to-r from-green-500 to-green-600 text-white">
    //             <CardContent className="p-4">
    //               <div className="flex items-center justify-between">
    //                 <div>
    //                   <p className="text-sm text-white/80">Arquivos Válidos</p>
    //                   <p className="text-2xl font-bold">
    //                     {saftHistory.filter((s) => s.status === "valido").length}
    //                   </p>
    //                 </div>
    //                 <CheckCircle className="w-8 h-8 text-white/60" />
    //               </div>
    //             </CardContent>
    //           </Card>
    //           <Card className="border-0 shadow-lg bg-gradient-to-r from-blue-500 to-blue-600 text-white">
    //             <CardContent className="p-4">
    //               <div>
    //                 <p className="text-sm text-white/80">Faturas Disponíveis</p>
    //                 <p className="text-2xl font-bold">{totalFaturasSaft}</p>
    //               </div>
    //             </CardContent>
    //           </Card>
    //           <Card className="border-0 shadow-lg bg-gradient-to-r from-emerald-500 to-teal-600 text-white">
    //             <CardContent className="p-4">
    //               <div>
    //                 <p className="text-sm text-white/80">Valor Total</p>
    //                 <p className="text-2xl font-bold">
    //                   {totalValorSaft.toLocaleString("pt-PT", {
    //                     style: "currency",
    //                     currency: "AOA",
    //                   })}
    //                 </p>
    //               </div>
    //             </CardContent>
    //           </Card>
    //         </div>

    //         <Card className="border-0 shadow-sm">
    //           <CardContent className="p-4">
    //             <div className="space-y-4">
    //               <Tabs
    //                 value={selectedPeriod}
    //                 onValueChange={(v: string) => setSelectedPeriod(v as any)}
    //               >
    //                 <TabsList className="grid grid-cols-5 w-full">
    //                   <TabsTrigger value="today" className="text-xs">
    //                     <Calendar className="w-3 h-3 mr-2" />
    //                     Hoje
    //                   </TabsTrigger>
    //                   <TabsTrigger value="week" className="text-xs">
    //                     <Calendar className="w-3 h-3 mr-2" />
    //                     Semana
    //                   </TabsTrigger>
    //                   <TabsTrigger value="month" className="text-xs">
    //                     <Calendar className="w-3 h-3 mr-2" />
    //                     Mês
    //                   </TabsTrigger>
    //                   <TabsTrigger value="year" className="text-xs">
    //                     <Calendar className="w-3 h-3 mr-2" />
    //                     Ano
    //                   </TabsTrigger>
    //                   <TabsTrigger value="custom" className="text-xs">
    //                     <Calendar className="w-3 h-3 mr-2" />
    //                     Personalizado
    //                   </TabsTrigger>
    //                 </TabsList>
    //               </Tabs>

    //               {selectedPeriod === "month" && (
    //                 <div className="flex gap-2">
    //                   <Select
    //                     value={selectedMonth}
    //                     onValueChange={setSelectedMonth}
    //                   >
    //                     <SelectTrigger className="w-full">
    //                       <SelectValue placeholder="Selecione o mês" />
    //                     </SelectTrigger>
    //                     <SelectContent>
    //                       {months.map((month, index) => (
    //                         <SelectItem
    //                           key={month}
    //                           value={`${currentYear}-${String(index + 1).padStart(2, "0")}`}
    //                         >
    //                           {month} {currentYear}
    //                         </SelectItem>
    //                       ))}
    //                     </SelectContent>
    //                   </Select>
    //                 </div>
    //               )}

    //               {selectedPeriod === "year" && (
    //                 <div className="flex gap-2">
    //                   <Select
    //                     value={selectedYear}
    //                     onValueChange={setSelectedYear}
    //                   >
    //                     <SelectTrigger className="w-full">
    //                       <SelectValue placeholder="Selecione o ano" />
    //                     </SelectTrigger>
    //                     <SelectContent>
    //                       {years.map((year) => (
    //                         <SelectItem key={year} value={year}>
    //                           {year}
    //                         </SelectItem>
    //                       ))}
    //                     </SelectContent>
    //                   </Select>
    //                 </div>
    //               )}

    //               {selectedPeriod === "custom" && (
    //                 <div className="flex gap-2">
    //                   <DatePicker
    //                     date={customStartDate}
    //                     setDate={setCustomStartDate}
    //                     placeholder="Data inicial"
    //                   />
    //                   <DatePicker
    //                     date={customEndDate}
    //                     setDate={setCustomEndDate}
    //                     placeholder="Data final"
    //                   />
    //                 </div>
    //               )}
    //             </div>
    //           </CardContent>
    //         </Card>

    //         <Card className="border-0 shadow-lg overflow-hidden">
    //           <CardHeader>
    //             <CardTitle className="flex items-center gap-2">
    //               <FileText className="w-5 h-5 text-violet-600" />
    //               Histórico de Exportações SAF-T
    //             </CardTitle>
    //           </CardHeader>
    //           <CardContent className="p-0">
    //             <Table>
    //               <TableHeader className="bg-gray-50">
    //                 <TableRow>
    //                   <TableHead className="text-xs">Período</TableHead>
    //                   <TableHead className="text-xs">Data Exportação</TableHead>
    //                   <TableHead className="text-xs">Operador</TableHead>
    //                   <TableHead className="text-xs text-right">
    //                     Nº Faturas
    //                   </TableHead>
    //                   <TableHead className="text-xs text-right">Total</TableHead>
    //                   <TableHead className="text-xs">Status</TableHead>
    //                   <TableHead className="text-xs text-right">Ações</TableHead>
    //                 </TableRow>
    //               </TableHeader>
    //               <TableBody>
    //                 {saftHistory.length === 0 ? (
    //                   <TableRow>
    //                     <TableCell
    //                       colSpan={7}
    //                       className="text-center py-8 text-gray-500"
    //                     >
    //                       Nenhum arquivo SAF-T exportado ainda
    //                     </TableCell>
    //                   </TableRow>
    //                 ) : (
    //                   saftHistory.map((saft) => (
    //                     <TableRow key={saft.id} className="hover:bg-gray-50">
    //                       <TableCell className="font-medium text-sm">
    //                         {saft.periodo}
    //                       </TableCell>
    //                       <TableCell className="text-sm">
    //                         {format(
    //                           parseISO(saft.dataExportacao),
    //                           "dd/MM/yyyy HH:mm",
    //                         )}
    //                       </TableCell>
    //                       <TableCell className="text-sm">
    //                         <div className="flex items-center gap-2">
    //                           <User className="w-3 h-3 text-gray-400" />
    //                           {saft.operador}
    //                         </div>
    //                       </TableCell>
    //                       <TableCell className="text-sm text-right">
    //                         {saft.numFaturas}
    //                       </TableCell>
    //                       <TableCell className="text-sm text-right font-medium">
    //                         {saft.total.toLocaleString("pt-PT", {
    //                           style: "currency",
    //                           currency: "AOA",
    //                         })}
    //                       </TableCell>
    //                       <TableCell>
    //                         <Badge
    //                           className={
    //                             saft.status === "valido"
    //                               ? "bg-green-100 text-green-700"
    //                               : saft.status === "pendente"
    //                                 ? "bg-yellow-100 text-yellow-700"
    //                                 : "bg-red-100 text-red-700"
    //                           }
    //                         >
    //                           {saft.status === "valido"
    //                             ? "Válido"
    //                             : saft.status === "pendente"
    //                               ? "Pendente"
    //                               : "Erro"}
    //                         </Badge>
    //                       </TableCell>
    //                       <TableCell className="text-right">
    //                         <Button
    //                           variant="outline"
    //                           size="sm"
    //                           onClick={() => {
    //                             setSelectedSaft(saft);
    //                             setShowSaftDetails(true);
    //                           }}
    //                           className="h-8"
    //                         >
    //                           <Eye className="w-3 h-3 mr-1" />
    //                           Detalhes
    //                         </Button>
    //                       </TableCell>
    //                     </TableRow>
    //                   ))
    //                 )}
    //               </TableBody>
    //             </Table>
    //           </CardContent>
    //         </Card>

    //         {faturasParaSaft.length > 0 && (
    //           <Card className="border-0 shadow-lg bg-gradient-to-r from-violet-600 to-purple-600 text-white">
    //             <CardContent className="p-6">
    //               <div className="flex items-center justify-between">
    //                 <div>
    //                   <p className="text-sm text-violet-100">
    //                     Dados disponíveis para exportação
    //                   </p>
    //                   <p className="text-2xl font-bold">
    //                     {totalFaturasSaft} faturas •{" "}
    //                     {totalValorSaft.toLocaleString("pt-PT", {
    //                       style: "currency",
    //                       currency: "AOA",
    //                     })}
    //                   </p>
    //                 </div>
    //                 <Button
    //                   onClick={handleExportSAFT}
    //                   disabled={isExportingSaft}
    //                   className="bg-white text-violet-700 hover:bg-violet-50"
    //                 >
    //                   {isExportingSaft ? (
    //                     <LoaderCircle className="w-4 h-4 mr-2 animate-spin" />
    //                   ) : (
    //                     <Download className="w-4 h-4 mr-2" />
    //                   )}
    //                   Exportar Agora
    //                 </Button>
    //               </div>
    //             </CardContent>
    //           </Card>
    //         )}
    //       </div>
    //     )}

    //     <Dialog open={showSaftDetails} onOpenChange={setShowSaftDetails}>
    //       <DialogContent className="max-w-md">
    //         <DialogHeader>
    //           <DialogTitle className="flex items-center gap-2 text-xl">
    //             <FileText className="w-5 h-5 text-violet-600" />
    //             Detalhes SAF-T
    //           </DialogTitle>
    //           <DialogDescription>
    //             Informações do arquivo fiscal exportado
    //           </DialogDescription>
    //         </DialogHeader>
    //         {selectedSaft && (
    //           <div className="space-y-4 py-4">
    //             <div className="bg-gray-50 rounded-lg p-4 space-y-3">
    //               <div className="flex justify-between text-sm">
    //                 <span className="text-gray-500">Período</span>
    //                 <span className="font-medium">{selectedSaft.periodo}</span>
    //               </div>
    //               <div className="flex justify-between text-sm">
    //                 <span className="text-gray-500">Data Exportação</span>
    //                 <span className="font-medium">
    //                   {format(
    //                     parseISO(selectedSaft.dataExportacao),
    //                     "dd/MM/yyyy HH:mm",
    //                   )}
    //                 </span>
    //               </div>
    //               <div className="flex justify-between text-sm">
    //                 <span className="text-gray-500">Operador</span>
    //                 <span className="font-medium">{selectedSaft.operador}</span>
    //               </div>
    //               <div className="border-t pt-2">
    //                 <div className="flex justify-between text-sm">
    //                   <span className="text-gray-500">Nº Faturas</span>
    //                   <span className="font-medium">
    //                     {selectedSaft.numFaturas}
    //                   </span>
    //                 </div>
    //                 <div className="flex justify-between text-sm">
    //                   <span className="text-gray-500">Total</span>
    //                   <span className="font-medium text-green-600">
    //                     {selectedSaft.total.toLocaleString("pt-PT", {
    //                       style: "currency",
    //                       currency: "AOA",
    //                     })}
    //                   </span>
    //                 </div>
    //               </div>
    //               <div className="border-t pt-2">
    //                 <div className="flex justify-between text-sm">
    //                   <span className="text-gray-500">Status</span>
    //                   <Badge
    //                     className={
    //                       selectedSaft.status === "valido"
    //                         ? "bg-green-100 text-green-700"
    //                         : "bg-red-100 text-red-700"
    //                     }
    //                   >
    //                     {selectedSaft.status === "valido" ? "Válido" : "Erro"}
    //                   </Badge>
    //                 </div>
    //               </div>
    //             </div>
    //           </div>
    //         )}
    //         <div className="flex justify-end">
    //           <Button variant="outline" onClick={() => setShowSaftDetails(false)}>
    //             Fechar
    //           </Button>
    //         </div>
    //       </DialogContent>
    //     </Dialog>
    //   </div>
  );
};