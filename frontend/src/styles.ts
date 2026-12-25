export const Container = ({children}: {children: React.ReactNode}) => {
  return (
    <div className="min-h-screen bg-gray-50 flex items-start justify-center p-4">
      {children}
    </div>
  );
};