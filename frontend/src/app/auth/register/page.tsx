import React, { Suspense } from "react";
const ClientRegister = React.lazy(() => import("./ClientRegister"));

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <ClientRegister />
    </Suspense>
  );
}
