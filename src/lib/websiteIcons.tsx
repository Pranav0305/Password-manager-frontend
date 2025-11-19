import { 
  Mail, 
  Facebook, 
  Twitter, 
  Instagram, 
  Linkedin, 
  Youtube, 
  Github, 
  ShoppingBag,
  CreditCard,
  Tv,
  Music,
  Cloud,
  Globe,
  Briefcase,
  DollarSign,
  Camera,
  MessageCircle
} from 'lucide-react';

export function getWebsiteIcon(url: string) {
  const lowerUrl = url.toLowerCase();
  
  // Email services
  if (lowerUrl.includes('gmail') || lowerUrl.includes('mail.google')) {
    return Mail;
  }
  if (lowerUrl.includes('outlook') || lowerUrl.includes('hotmail')) {
    return Mail;
  }
  if (lowerUrl.includes('yahoo')) {
    return Mail;
  }
  
  // Social Media
  if (lowerUrl.includes('facebook')) {
    return Facebook;
  }
  if (lowerUrl.includes('twitter') || lowerUrl.includes('x.com')) {
    return Twitter;
  }
  if (lowerUrl.includes('instagram')) {
    return Instagram;
  }
  if (lowerUrl.includes('linkedin')) {
    return Linkedin;
  }
  if (lowerUrl.includes('youtube')) {
    return Youtube;
  }
  if (lowerUrl.includes('tiktok')) {
    return Music;
  }
  if (lowerUrl.includes('snapchat')) {
    return Camera;
  }
  if (lowerUrl.includes('whatsapp') || lowerUrl.includes('telegram') || lowerUrl.includes('discord')) {
    return MessageCircle;
  }
  
  // Shopping
  if (lowerUrl.includes('amazon')) {
    return ShoppingBag;
  }
  if (lowerUrl.includes('ebay') || lowerUrl.includes('etsy')) {
    return ShoppingBag;
  }
  
  // Finance
  if (lowerUrl.includes('bank') || lowerUrl.includes('chase') || lowerUrl.includes('wellsfargo')) {
    return DollarSign;
  }
  if (lowerUrl.includes('paypal') || lowerUrl.includes('venmo') || lowerUrl.includes('stripe')) {
    return CreditCard;
  }
  
  // Entertainment
  if (lowerUrl.includes('netflix') || lowerUrl.includes('hulu') || lowerUrl.includes('disney')) {
    return Tv;
  }
  if (lowerUrl.includes('spotify') || lowerUrl.includes('apple music')) {
    return Music;
  }
  
  // Development
  if (lowerUrl.includes('github')) {
    return Github;
  }
  
  // Cloud/Storage
  if (lowerUrl.includes('dropbox') || lowerUrl.includes('drive') || lowerUrl.includes('icloud')) {
    return Cloud;
  }
  
  // Work
  if (lowerUrl.includes('slack') || lowerUrl.includes('teams') || lowerUrl.includes('zoom')) {
    return Briefcase;
  }
  
  // Default
  return Globe;
}
