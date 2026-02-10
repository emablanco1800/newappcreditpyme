import React, { useRef } from "react";
import SignatureCanvas from "react-signature-canvas";

interface SignaturePadProps {
  onChange: (signature: string) => void;
}

const SignaturePad: React.FC<SignaturePadProps> = ({ onChange }) => {
  const sigCanvas = useRef<SignatureCanvas | null>(null);

  const clear = () => {
    sigCanvas.current?.clear();
    onChange("");
  };

  const save = () => {
    if (sigCanvas.current && !sigCanvas.current.isEmpty()) {
      const data = sigCanvas.current.toDataURL("image/png");
      onChange(data);
    }
  };

  return (
    <div className="flex flex-col items-center space-y-4">
      <SignatureCanvas
        ref={sigCanvas}
        penColor="black"
        canvasProps={{
          width: 400,
          height: 150,
          className:
            "border-2 border-dashed border-gray-400 rounded-lg bg-white",
        }}
      />
      <div className="flex gap-4">
        <button
          type="button"
          onClick={clear}
          className="bg-gray-200 hover:bg-gray-300 text-gray-700 py-1 px-3 rounded-lg text-sm font-medium"
        >
          Borrar
        </button>
        <button
          type="button"
          onClick={save}
          className="bg-green-500 hover:bg-green-600 text-white py-1 px-3 rounded-lg text-sm font-medium"
        >
          Guardar firma
        </button>
      </div>
    </div>
  );
};

export default SignaturePad;
