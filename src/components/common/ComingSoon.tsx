export function ComingSoon({ label }: { label: string }) {
  return (
    <div className="mx-auto flex min-h-[50vh] max-w-md flex-col items-center justify-center gap-2 p-6 text-center">
      <p className="text-sm text-muted-foreground">
        {label} 화면은 다음 단계에서 만들 예정이에요.
      </p>
    </div>
  );
}
