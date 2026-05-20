import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";

const PaymentSuccess = () => {
  const [params] = useSearchParams();
  const sessionId = params.get("session_id");

  useEffect(() => {
    const verifyPayment = async () => {
      if (!sessionId) return;

      try {
        // এখানে backend verify API call করবে
        // await axios.get(`/api/payment/verify/${sessionId}`);
        console.log("Verifying payment:", sessionId);
      } catch (err) {
        console.error("Verification failed", err);
      }
    };

    verifyPayment();
  }, [sessionId]);

  return (
    <div className="h-screen flex flex-col items-center justify-center text-center">
      <div className="text-green-600 text-5xl">✔</div>
      <h1 className="text-3xl font-bold mt-4">Payment Successful</h1>
      <p className="text-gray-500 mt-2">Your order has been placed successfully.</p>
    </div>
  );
};

export default PaymentSuccess;