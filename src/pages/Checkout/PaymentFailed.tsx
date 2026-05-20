const PaymentFailed = () => {
  return (
    <div className="h-screen flex flex-col items-center justify-center text-center">
      <div className="text-red-600 text-5xl">✖</div>
      <h1 className="text-3xl font-bold mt-4">Payment Failed</h1>
      <p className="text-gray-500 mt-2">
        Something went wrong. Please try again.
      </p>
    </div>
  );
};

export default PaymentFailed;