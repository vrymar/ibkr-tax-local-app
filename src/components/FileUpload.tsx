import { useRef } from 'react';

interface FileUploadProps {
  onFileSelected: (file: File) => Promise<void> | void;
  fileName?: string;
}

export function FileUpload({ onFileSelected, fileName }: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  return (
    <section className="panel">
      <h2>1. XML з Interactive Brokers</h2>
      <div className="row gap">
        <input
          ref={inputRef}
          type="file"
          accept=".xml,text/xml,application/xml"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void onFileSelected(file);
          }}
        />       
      </div>
      <div className="muted">{fileName ? `Завантажено: ${fileName}` : 'Файл ще не вибрано'}</div>
      <div className="hint">
        Застосунок працює лише в браузері. XML не надсилається на сервер, обробка виконується локально.
      </div>
    </section>
  );
}
