import {
  Building2,
  Calendar,
  ClipboardList,
  Contact,
  FileText,
  Globe,
  Image,
  Link2,
  Mail,
  MapPin,
  MessageSquare,
  Music,
  Phone,
  PlayCircle,
  Star,
  Ticket,
  UtensilsCrossed,
  Wifi,
} from 'lucide-react';
import { QRTypeId } from '../types/qr';
import {
  FacebookBrandIcon,
  InstagramBrandIcon,
  WhatsAppIcon,
} from './BrandIcons';

interface QRTypeIconProps {
  type: QRTypeId;
  className?: string;
  strokeWidth?: number;
}

export function QRTypeIcon({
  type,
  className = 'w-5 h-5',
  strokeWidth = 1.65,
}: QRTypeIconProps) {
  switch (type) {
    case 'website':
      return <Globe className={className} strokeWidth={strokeWidth} />;
    case 'links':
      return <Link2 className={className} strokeWidth={strokeWidth} />;
    case 'menu':
      return <UtensilsCrossed className={className} strokeWidth={strokeWidth} />;
    case 'pdf':
      return <FileText className={className} strokeWidth={strokeWidth} />;
    case 'business':
      return <Building2 className={className} strokeWidth={strokeWidth} />;
    case 'event':
      return <Calendar className={className} strokeWidth={strokeWidth} />;
    case 'coupon':
      return <Ticket className={className} strokeWidth={strokeWidth} />;
    case 'review':
      return <Star className={className} strokeWidth={strokeWidth} />;
    case 'forms':
      return <ClipboardList className={className} strokeWidth={strokeWidth} />;
    case 'video':
      return <PlayCircle className={className} strokeWidth={strokeWidth} />;
    case 'mp3':
      return <Music className={className} strokeWidth={strokeWidth} />;
    case 'images':
      return <Image className={className} strokeWidth={strokeWidth} />;
    case 'wifi':
      return <Wifi className={className} strokeWidth={strokeWidth} />;
    case 'vcard':
      return <Contact className={className} strokeWidth={strokeWidth} />;
    case 'whatsapp':
      return <WhatsAppIcon className={className} />;
    case 'instagram':
      return <InstagramBrandIcon className={className} />;
    case 'facebook':
      return <FacebookBrandIcon className={className} />;
    case 'email':
      return <Mail className={className} strokeWidth={strokeWidth} />;
    case 'sms':
      return <MessageSquare className={className} strokeWidth={strokeWidth} />;
    case 'phone':
      return <Phone className={className} strokeWidth={strokeWidth} />;
    case 'location':
      return <MapPin className={className} strokeWidth={strokeWidth} />;
  }
}
