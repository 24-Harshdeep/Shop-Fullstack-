import React from 'react';

const CheckoutSteps = ({ step1, step2, step3, step4 }) => {
  const steps = [
    { number: 1, label: 'Shipping', active: step1 },
    { number: 2, label: 'Payment Method', active: step2 },
    { number: 3, label: 'Payment Details', active: step3 },
    { number: 4, label: 'Review Order', active: step4 }
  ];

  return (
    <div className="checkout-steps py-8">
      <div className="flex items-center justify-between max-w-3xl mx-auto">
        {steps.map((step, index) => (
          <React.Fragment key={step.number}>
            {/* Step Circle */}
            <div className="flex flex-col items-center">
              <div className={`
                w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg transition-all
                ${step.active 
                  ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg' 
                  : 'bg-gray-200 text-gray-500'
                }
              `}>
                {step.number}
              </div>
              <span className={`
                mt-2 text-sm font-medium
                ${step.active ? 'text-purple-600' : 'text-gray-500'}
              `}>
                {step.label}
              </span>
            </div>

            {/* Connector Line */}
            {index < steps.length - 1 && (
              <div className="flex-1 h-1 mx-4">
                <div className={`
                  h-full rounded transition-all
                  ${steps[index + 1].active ? 'bg-gradient-to-r from-purple-600 to-blue-600' : 'bg-gray-200'}
                `} />
              </div>
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

export default CheckoutSteps;