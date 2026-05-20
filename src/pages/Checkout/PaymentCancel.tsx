const PaymentCancel = () => {
  return (
    <div className="h-screen flex flex-col items-center justify-center text-center">
      <div className="text-yellow-500 text-5xl">⚠</div>
      <h1 className="text-3xl font-bold mt-4">Payment Cancelled</h1>
      <p className="text-gray-500 mt-2">You cancelled the payment process.</p>
    </div>
  );
};

export default PaymentCancel;