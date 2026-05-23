import Image from "next/image";
import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen py-2 bg-black-100">
      <h1 className="text-4xl font-bold mb-4">Welcome to the Mock Bank</h1>
      <p className="text-lg mb-8">Your virtual banking experience starts here!</p>
      <p className="text-lg mb-8">Click the image below to go to the banking workspace:</p>
      
      <Link href="/banking">
        <Image
          src="/bank.png"
          alt="Bank Image"
          width={500}
          height={300}
          className="rounded-lg shadow-lg"
        />
      </Link>
      <div className="mt-8 flex gap-4">
        <Link href="/user" className="text-blue-500 underline">
          User page
        </Link>
        <Link href="/banking" className="text-blue-500 underline">
          Banking workspace
        </Link>
      </div>
    </div>
  );
}
