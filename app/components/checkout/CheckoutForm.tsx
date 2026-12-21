"use client";

import { useEffect, useState } from 'react';
import { auth, db } from '../../firebase';
import { doc, getDoc } from 'firebase/firestore';
import { deliverySchema, type DeliveryDetails } from '../../lib/checkout';
import { site } from '../../lib/site';
import Link from 'next/link';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../hooks/use-toast';
import { formatPrice } from '../../lib/format';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Separator } from '../ui/separator';
import { 
  Loader2, 
  MapPin, 
  CreditCard, 
  Edit,
  Package,
  Truck,
  User,
  Phone
} from 'lucide-react';

export function CheckoutForm() {
  const { user } = useAuth();
  const { cartItems, getCartTotal } = useCart();
  const { toast } = useToast();
  
  const [isLoading, setIsLoading] = useState(false);
  const [deliveryDetails, setDeliveryDetails] = useState<DeliveryDetails>({
    fullName: user?.name || '',
    phone: '',
    gpsAddress: '',
    landmark: '',
    area: '',
    city: '',
    region: 'Greater Accra',
    additionalDirections: ''
  });
  const [editingAddress, setEditingAddress] = useState(false);
  const [hasProfileAddress, setHasProfileAddress] = useState(false);

  useEffect(() => {
    if (!user) return;
    let active = true;
    setEditingAddress(true);
    setHasProfileAddress(false);
    async function loadAddress() {
      if (!user) return;
      try {
        const profile = (await getDoc(doc(db, 'users', user.id))).data();
        const legacy = localStorage.getItem(`delivery_${user.email}`);
        const saved = profile?.address
          ? { ...profile.address, fullName: profile.name, phone: profile.phone }
          : legacy ? JSON.parse(legacy) : null;
        const parsed = deliverySchema.safeParse(saved);
        if (!active) return;
        setDeliveryDetails(previous => ({ ...previous, fullName: user.name ?? '' }));
        if (parsed.success) {
          setDeliveryDetails(parsed.data);
          setHasProfileAddress(true);
          setEditingAddress(false);
        }
      } catch {
        // Manual address entry remains available.
      }
    }
    void loadAddress();
    return () => { active = false; };
  }, [user]);

  const needsDeliveryQuote = deliveryDetails.region !== site.onlineDeliveryRegion;

  const handlePayment = async () => {
    const delivery = deliverySchema.safeParse(deliveryDetails);
    if (!delivery.success || !cartItems.length || !auth.currentUser) {
      toast({ title: 'Check your delivery details', description: 'Enter your name, a valid phone number, area and city.', variant: 'destructive' });
      return;
    }
    setIsLoading(true);
    try {
      const items = cartItems.map(({ id, quantity, price }) => ({ id, quantity, price }));
      const fingerprint = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify({ items, delivery: delivery.data })));
      const attemptKey = `checkout-attempt:${user?.id}:${Array.from(new Uint8Array(fingerprint), byte => byte.toString(16).padStart(2, '0')).join('')}`;
      const attempt = sessionStorage.getItem(attemptKey) ?? `bm-${crypto.randomUUID().replaceAll('-', '')}`;
      sessionStorage.setItem(attemptKey, attempt);
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${await auth.currentUser.getIdToken()}` },
        body: JSON.stringify({ attempt, delivery: delivery.data, items }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      sessionStorage.setItem(`checkout:${attempt}`, JSON.stringify({ uid: user?.id, items, attemptKey }));
      window.location.assign(result.url);
    } catch (error) {
      toast({ title: 'Payment could not start', description: error instanceof Error ? error.message : 'Please try again.', variant: 'destructive' });
      setIsLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Delivery Information */}
      <div className="lg:col-span-2 space-y-6">
        <Card className="border-gray-200">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Truck className="h-5 w-5 text-gray-600" />
                <CardTitle className="text-black">Delivery Information</CardTitle>
              </div>
              {hasProfileAddress && !editingAddress && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setEditingAddress(true)}
                  className="text-black border-gray-300 hover:bg-gray-50"
                >
                  <Edit className="h-4 w-4 mr-2" />
                  Edit
                </Button>
              )}
            </div>
            <CardDescription className="text-gray-600">
              {hasProfileAddress && !editingAddress 
                ? "Using your saved delivery address"
                : "Enter your delivery details"
              }
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {!editingAddress && hasProfileAddress ? (
              <div className="bg-gray-50 p-4 rounded-lg space-y-3">
                <div className="flex items-center space-x-2">
                  <User className="h-4 w-4 text-gray-600" />
                  <span className="font-medium text-black">{deliveryDetails.fullName}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Phone className="h-4 w-4 text-gray-600" />
                  <span className="text-gray-700">{deliveryDetails.phone}</span>
                </div>
                <div className="flex items-start space-x-2">
                  <MapPin className="h-4 w-4 text-gray-600 mt-0.5" />
                  <div className="text-gray-700">
                    {deliveryDetails.gpsAddress && <p>GPS: {deliveryDetails.gpsAddress}</p>}
                    {deliveryDetails.landmark && <p>Near: {deliveryDetails.landmark}</p>}
                    <p>{deliveryDetails.area}, {deliveryDetails.city}</p>
                    <p>{deliveryDetails.region}, Ghana</p>
                    {deliveryDetails.additionalDirections && (
                      <p className="text-sm text-gray-600 mt-1">{deliveryDetails.additionalDirections}</p>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="fullName">Full Name *</Label>
                    <Input
                      id="fullName"
                      value={deliveryDetails.fullName}
                      onChange={(e) => setDeliveryDetails(prev => ({ ...prev, fullName: e.target.value }))}
                      placeholder="John Doe"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number *</Label>
                    <Input
                      id="phone"
                      value={deliveryDetails.phone}
                      onChange={(e) => setDeliveryDetails(prev => ({ ...prev, phone: e.target.value }))}
                      placeholder="+233 24 123 4567"
                      required
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="gpsAddress">GPS Address</Label>
                  <Input
                    id="gpsAddress"
                    value={deliveryDetails.gpsAddress}
                    onChange={(e) => setDeliveryDetails(prev => ({ ...prev, gpsAddress: e.target.value }))}
                    placeholder="GA-123-4567"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="landmark">Landmark</Label>
                  <Input
                    id="landmark"
                    value={deliveryDetails.landmark}
                    onChange={(e) => setDeliveryDetails(prev => ({ ...prev, landmark: e.target.value }))}
                    placeholder="Near Accra Mall"
                  />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="area">Area *</Label>
                    <Input
                      id="area"
                      value={deliveryDetails.area}
                      onChange={(e) => setDeliveryDetails(prev => ({ ...prev, area: e.target.value }))}
                      placeholder="East Legon"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="city">City *</Label>
                    <Input
                      id="city"
                      value={deliveryDetails.city}
                      onChange={(e) => setDeliveryDetails(prev => ({ ...prev, city: e.target.value }))}
                      placeholder="Accra"
                      required
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="region">Region</Label>
                  <select
                    id="region"
                    value={deliveryDetails.region}
                    onChange={(e) => setDeliveryDetails(prev => ({ ...prev, region: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent"
                  >
                    <option value="Greater Accra">Greater Accra</option>
                    <option value="Ashanti">Ashanti</option>
                    <option value="Western">Western</option>
                    <option value="Central">Central</option>
                    <option value="Eastern">Eastern</option>
                    <option value="Northern">Northern</option>
                  </select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="additionalDirections">Additional Directions</Label>
                  <Textarea
                    id="additionalDirections"
                    value={deliveryDetails.additionalDirections}
                    onChange={(e) => setDeliveryDetails(prev => ({ ...prev, additionalDirections: e.target.value }))}
                    placeholder="Turn left after the traffic light, white gate with blue doors..."
                    rows={3}
                  />
                </div>
                
                {hasProfileAddress && (
                  <Button
                    variant="outline"
                    onClick={() => setEditingAddress(false)}
                    className="w-full text-black border-gray-300 hover:bg-gray-50"
                  >
                    Use This Address
                  </Button>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Order Summary */}
      <div className="lg:col-span-1">
        <Card className="border-gray-200 sticky top-4">
          <CardHeader>
            <div className="flex items-center space-x-2">
              <Package className="h-5 w-5 text-gray-600" />
              <CardTitle className="text-black">Order Summary</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              {cartItems && cartItems.length > 0 ? cartItems.map((item) => (
                <div key={item.id} className="flex justify-between items-center">
                  <div>
                    <p className="font-medium text-black">{item.name}</p>
                    <p className="text-sm text-gray-600">Qty: {item.quantity}</p>
                  </div>
                  <p className="font-medium text-black">{formatPrice(item.price * item.quantity)}</p>
                </div>
              )) : (
                <p className="text-gray-500 text-center py-4">No items in cart</p>
              )}
            </div>
            
            <Separator />
            
            <div className="space-y-2">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>{formatPrice(getCartTotal())}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Delivery</span>
                <span>{formatPrice(site.deliveryFee)}</span>
              </div>
              <Separator />
              <div className="flex justify-between text-lg font-bold text-black">
                <span>Total</span>
                <span>{formatPrice(getCartTotal() + site.deliveryFee)}</span>
              </div>
            </div>
            
            <Button
              onClick={handlePayment}
              disabled={isLoading || needsDeliveryQuote}
              className="w-full bg-black hover:bg-gray-800 text-white mt-6"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <CreditCard className="mr-2 h-4 w-4" />
                  Pay with Paystack
                </>
              )}
            </Button>
            
            {needsDeliveryQuote && <p className="text-sm">Online delivery is available in Greater Accra. <Link href="/contact" className="underline">Request a delivery quote</Link> for another region.</p>}
            <Link href="/orders" className="block text-center text-sm underline">Check an existing order</Link>
            <Link href="/policies" className="block text-center text-sm underline">Delivery, returns and privacy</Link>
            <p className="text-xs text-gray-500 text-center">
              Payments are processed by Paystack.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
