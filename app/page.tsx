import { ModeToggle } from "@/components/common/ModeToggleBtn";

export default function Home() {
  return (
    <div>
      {/* HomePage */}
      <div className="flex justify-between items-center">
        <h1>Qquest</h1>
        <ModeToggle />
      </div>

      <div>Main Content</div>
      <div>Footer</div>
    </div>
  );
}
