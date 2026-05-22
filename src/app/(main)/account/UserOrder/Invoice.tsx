import React, { useRef } from "react";
import dayjs from "dayjs";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import {
  Facebook,
  Linkedin,
  Instagram,
  Youtube,
  X,
} from "lucide-react";
import logo from "@/assets/logo.png";

const Invoice = ({ order }: any) => {
  const invoiceRef = useRef<HTMLDivElement>(null);

  // Helper to get Status Styles
  const getStatusStyles = (status: string) => {
    switch (status?.toLowerCase()) {
      case "paid":
        return "bg-green-100 text-green-700 border-green-200";
      case "partial":
        return "bg-blue-100 text-blue-700 border-blue-200";
      case "pending":
        return "bg-orange-100 text-orange-700 border-orange-200";
      default:
        return "bg-gray-100 text-gray-700 border-gray-200";
    }
  };

  // Helper for Payment Method Visuals
  const renderPaymentMethod = (method: string) => {
    const m = method?.toLowerCase();
    const baseClass = "px-2 py-0.5 rounded text-[10px] font-bold uppercase mr-2";
    
    if (m === "bkash") return <span className={`${baseClass} bg-[#D12053] text-white`}>bKash</span>;
    if (m === "nagad") return <span className={`${baseClass} bg-[#F7941D] text-white`}>Nagad</span>;
    if (m === "rocket") return <span className={`${baseClass} bg-[#8C3494] text-white`}>Rocket</span>;
    if (m === "cod") return <span className={`${baseClass} bg-slate-700 text-white`}>COD</span>;
    if (["visa", "mastercard"].includes(m)) return <span className={`${baseClass} bg-blue-600 text-white`}>{m}</span>;
    
    return <span className="capitalize">{method}</span>;
  };

  const handleDownload = async () => {
    if (!invoiceRef.current) return;
    const canvas = await html2canvas(invoiceRef.current, { scale: 2, useCORS: true });
    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF("p", "mm", "a4");
    const imgWidth = 210;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    pdf.addImage(imgData, "PNG", 0, 0, imgWidth, imgHeight);
    pdf.save(`invoice-${order.orderId}.pdf`);
  };

  return (
    <div className="bg-gray-50 min-h-screen p-4 md:p-10">
      {/* HEADER ACTION BAR */}
      <div className="max-w-5xl mx-auto flex justify-end mb-6">
        <button
          onClick={handleDownload}
          className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-green-600 text-white text-sm font-semibold hover:bg-green-700 transition-all shadow-md active:scale-95"
        >
          <span>Download Invoice</span>
        </button>
      </div>

      {/* INVOICE BODY */}
      <div
        ref={invoiceRef}
        className="max-w-[800px] mx-auto  bg-white p-8 md:p-12  shadow-2xl  border-gray-100 text-gray-800"
      >
        {/* <div className="h-2 bg-green-600 w-full" /> */}
        {/* HEADER */}
        <div className="flex flex-col md:flex-row justify-between items-start gap-10 border-b border-gray-100 pb-10">


            <div>
      {/* Logo Section */}
      <div className="flex items-center gap-4">
        <img
          src={logo}
          alt="logo"
          className="w-20 h-20 object-contain"   // 🔥 bigger logo
        />

        <div>
          {/* optional text */}
          {/* <h1 className="text-2xl font-black text-primary">UPAYON</h1> */}
        </div>
      </div>

      {/* Info */}
      <div className="mt-6 text-sm text-gray-500 leading-relaxed">
        <p className="font-medium text-gray-700">Upayon Bangladesh</p>
        <p>Nikkunja 02, Dhaka, Bangladesh</p>
        <p>📞 01850273117</p>
        <p>✉️ info@upayon.com</p>
      </div>

      {/* Social Media */}
      <div className="flex items-center gap-4 mt-5 text-gray-600">
        <a href="#" className="hover:text-blue-600 transition">
          <Facebook size={18} />
        </a>

        <a href="#" className="hover:text-blue-700 transition">
          <Linkedin size={18} />
        </a>

        <a href="#" className="hover:text-pink-500 transition">
          <Instagram size={18} />
        </a>

        <a href="#" className="hover:text-red-500 transition">
          <Youtube size={18} />
        </a>

        <a href="#" className="hover:text-black transition">
          <X size={18} />
        </a>
      </div>
    </div>



            
          {/* <div>
            <div className="flex items-center gap-3">
              <img src={logo} alt="logo" className="w-14 h-14 object-contain" />
              <div>
                <h1 className="text-2xl font-black text-primary tracking-tight">UPAYON</h1>
                <p className="text-[10px] text-gray-400 tracking-widest uppercase">Premium Shopping</p>
              </div>
            </div>

            <div className="mt-6 text-sm text-gray-500 leading-relaxed">
              <p className="font-medium text-gray-700">Upayon Bangladesh</p>
              <p>Nikkunja 02, Dhaka, Bangladesh</p>
              <p>📞 01850273117</p>
              <p>✉️ info@upayon.com</p>
            </div>
          </div> */}

          <div className="md:text-right w-full md:w-auto">
            <h2 className="text-5xl font-black text-gray-100 mb-4 select-none">UPAYON</h2>
            <div className="space-y-2 text-sm">
              <p><span className="text-gray-400">Order ID:</span> <span className="font-mono font-bold">#{order.orderId}</span></p>
              <p><span className="text-gray-400">Date:</span> <span className="font-medium">{dayjs(order.createdAt).format("DD MMM YYYY")}</span></p>
              <div className="flex md:justify-end items-center gap-2">
                <span className="text-gray-400">Payment:</span>
                {renderPaymentMethod(order.paymentMethod)}
              </div>
            </div>
          </div>
        </div>

        {/* INFO GRID */}
        <div className="grid md:grid-cols-2 gap-0 border-b border-gray-100">
          <div className="py-10 md:pr-10 md:border-r border-gray-100">
            <h3 className="text-xs uppercase tracking-widest font-bold text-gray-400 mb-4">Billing Details</h3>
            <div className="space-y-1">
              <p className="text-lg font-bold text-gray-900">{order.customer?.name}</p>
              <p className="text-sm text-gray-600">{order.customer?.number}</p>
              <p className="text-sm text-gray-600">{order.customer?.email}</p>
              <p className="text-sm text-gray-600 mt-2">{order.customer?.address}</p>
            </div>
          </div>

          <div className="py-10 md:pl-10">
            <h3 className="text-xs uppercase tracking-widest font-bold text-gray-400 mb-4 md:text-right">Payment Status</h3>
            <div className="flex flex-col md:items-end gap-3">
              <span className={`px-4 py-1 rounded-full text-xs font-bold border ${getStatusStyles(order.paymentStatus)}`}>
                {order.paymentStatus?.toUpperCase()}
              </span>
              <div className="text-right space-y-1">
                <p className="text-sm">Paid: <span className="font-semibold text-gray-900">৳{Math.round(order.paidAmount || 0)}</span></p>
                <p className="text-sm text-red-500">Due: <span className="font-semibold">৳{Math.round(order.due || 0)}</span></p>
              </div>
            </div>
          </div>
        </div>

        {/* TABLE */}
        <div className="py-10">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-gray-800 border-b text-left">
                <th className="pb-4 font-medium">Product Description</th>
                <th className="pb-4 font-medium">Price</th>
                <th className="pb-4 font-medium text-center">Qty</th>
                <th className="pb-4 font-medium text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {order.items?.map((item: any) => (
                <tr key={item._id}>
                  <td className="py-5 flex gap-4 items-center">
                    <img
                      src={item.product?.thumbnail?.url}
                      className="w-12 h-12 rounded-lg object-cover bg-gray-50 border border-gray-100"
                      alt=""
                    />
                    <div>
                      <p className="font-bold text-gray-800 line-clamp-1">{item.name}</p>
                      <p className="text-[10px] text-gray-400">SKU: {item._id.slice(-6).toUpperCase()}</p>
                    </div>
                  </td>
                  <td className="py-5 text-gray-600">৳{Math.round(item.price)}</td>
                  <td className="py-5 text-center font-medium">{item.quantity}</td>
                  <td className="py-5 text-right font-bold text-gray-900">
                    ৳{Math.round(item.price * item.quantity)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        
        {/* FINAL TOTALS */}
          <div className="flex justify-end">
            <div className="w-[300px] space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Sub-Total Amount</span>
                <span className="font-bold text-gray-900">৳{Math.round(order.subTotal)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Shipping & Handling</span>
                <span className="font-bold text-gray-900">৳{Math.round(order.deliveryCharge || 0)}</span>
              </div>
              <div className="flex justify-between items-center pt-4 border-t-2 border-gray-900">
                <span className="text-base font-black uppercase italic">Grand Total</span>
                <span className="text-2xl font-black text-green-700 font-mono">৳{Math.round(order.grandTotal)}</span>
              </div>
            </div>
          </div>

        {/* FOOTER */}
        <div className="mt-20 text-center">
            <div className="inline-block border-t border-gray-100 pt-6 px-10">
              <p className="text-sm font-medium text-gray-800">Thank you for your purchase!</p>
              <p className="text-[11px] text-gray-400 mt-1 uppercase tracking-widest">Visit us again at www.upayon.com</p>
            </div>
          </div>
      </div>
    </div>
  );
};

export default Invoice;