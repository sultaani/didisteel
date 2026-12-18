import { Award, CheckCircle2, Clock, DoorOpen, Fence, Flame, Hammer, Layers, MapPin, MessageCircle, Phone, Ruler, ShieldCheck, Star, Truck, Users, Wrench, AppWindow, Cylinder, type LucideIcon } from 'lucide-react';

const MAP: Record<string, LucideIcon> = {
  door: DoorOpen, rail: Fence, gate: Fence, shield: ShieldCheck, pipe: Cylinder, award: Award, hammer: Hammer, users: Users, message: MessageCircle,
  ruler: Ruler, flame: Flame, truck: Truck, wrench: Wrench, window: AppWindow, layers: Layers, star: Star, check: CheckCircle2, clock: Clock, phone: Phone, map: MapPin,
};
export default function Icon({ name, size = 24, className }: { name: string; size?: number; className?: string }) {
  const C = MAP[name] ?? Hammer;
  return <C size={size} className={className} aria-hidden />;
}
