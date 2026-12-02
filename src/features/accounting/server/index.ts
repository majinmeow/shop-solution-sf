import "server-only";

// Accounting's public server interface. Other modules import only from here.
// Storefront: call invoiceOrder(order.id) after saving a paid order.
export {
  getInvoice,
  getInvoiceForOrder,
  invoiceOrder,
  invoicePaidOrders,
  listInvoices,
  resetAccounting,
} from "./services/invoices";
export {
  createInvoiceHandler,
  getInvoiceHandler,
  listInvoicesHandler,
  resetHandler,
} from "./actions/api-handlers";
export { openApiYamlResponse } from "./docs";
export { InvoicesScreen } from "../components/invoices-screen";
export { AccountingDocs } from "../components/docs/accounting-docs";
