import { useState, useEffect } from "react";
import {
  DoorOpen,
  Smartphone,
  CreditCard,
  Zap,
  Droplets,
  MapPin,
  Wifi,
  WifiOff,
  Settings,
  History,
  Users,
} from "lucide-react";

export default function HomePage() {
  const [toilets, setToilets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchToilets();
  }, []);

  const fetchToilets = async () => {
    try {
      const response = await fetch("/api/toilets");
      if (response.ok) {
        const data = await response.json();
        setToilets(data.toilets || []);
      }
    } catch (error) {
      console.error("Failed to fetch toilets:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (toilet) => {
    if (!toilet.is_online) return "bg-red-500";
    if (toilet.is_occupied) return "bg-yellow-500";
    return "bg-green-500";
  };

  const getStatusText = (toilet) => {
    if (!toilet.is_online) return "Offline";
    if (toilet.is_occupied) return "Occupied";
    return "Available";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-lg">
                <img
                  src="https://ucarecdn.com/43c4bd53-53b3-4a13-a0bc-3a720325f2f6/-/format/auto/"
                  alt="SmartenGo Logo"
                  className="w-10 h-10 object-contain"
                />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">SmartenGo</h1>
                <p className="text-sm text-gray-600">
                  Modern IoT-enabled restroom facilities
                </p>
              </div>
            </div>
            <div className="flex space-x-4">
              <a
                href="/account/signin"
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                Sign In
              </a>
              <a
                href="/account/signup"
                className="border border-blue-600 text-blue-600 px-6 py-2 rounded-lg hover:bg-blue-50 transition-colors font-medium"
              >
                Create Account
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-5xl font-bold text-gray-900 mb-6">
            The Future of
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">
              {" "}
              Smart Restrooms
            </span>
          </h2>
          <p className="text-xl text-gray-600 mb-12 max-w-3xl mx-auto">
            Experience cutting-edge toilet technology with automated controls,
            multiple payment options, and real-time monitoring. Built with
            Arduino, IoT sensors, and modern mobile apps.
          </p>

          {/* Features Grid */}
          <div className="grid md:grid-cols-3 gap-8 mb-16">
            <div className="bg-white rounded-xl p-8 shadow-lg hover:shadow-xl transition-shadow">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Smartphone className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">
                Multiple Payment Options
              </h3>
              <p className="text-gray-600">
                Pay with RFID cards, mobile money (MoMo), or through the mobile
                app. Flexible payment system for all users.
              </p>
            </div>

            <div className="bg-white rounded-xl p-8 shadow-lg hover:shadow-xl transition-shadow">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Zap className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">
                Automated Controls
              </h3>
              <p className="text-gray-600">
                Motion sensors detect occupancy, automatic door controls, smart
                flushing system, and perfume spray activation.
              </p>
            </div>

            <div className="bg-white rounded-xl p-8 shadow-lg hover:shadow-xl transition-shadow">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <DoorOpen className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">
                Manual Override
              </h3>
              <p className="text-gray-600">
                Emergency manual door opening through the mobile app. Always
                accessible when you need it most.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Live Status Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h3 className="text-3xl font-bold text-gray-900 mb-4">
              Live Facility Status
            </h3>
            <p className="text-lg text-gray-600">
              Real-time monitoring of all 10 SmartenGo toilet units
            </p>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <p className="mt-4 text-gray-600">Loading facility status...</p>
            </div>
          ) : toilets.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-600">No facilities available</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {toilets.map((toilet) => (
                <div
                  key={toilet.id}
                  className="bg-gray-50 rounded-xl p-6 border border-gray-200"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h4 className="text-lg font-semibold text-gray-900">
                        {toilet.name}
                      </h4>
                      <div className="flex items-center text-sm text-gray-600 mt-1">
                        <MapPin className="w-4 h-4 mr-1" />
                        {toilet.location}
                      </div>
                    </div>
                    <div className="flex flex-col items-end space-y-2">
                      <div
                        className={`flex items-center px-3 py-1 rounded-full text-white text-sm font-medium ${getStatusColor(toilet)}`}
                      >
                        {toilet.is_online ? (
                          <Wifi className="w-4 h-4 mr-1" />
                        ) : (
                          <WifiOff className="w-4 h-4 mr-1" />
                        )}
                        {getStatusText(toilet)}
                      </div>
                      {toilet.light_status && (
                        <div className="flex items-center px-2 py-1 bg-yellow-100 text-yellow-800 rounded text-xs">
                          <Zap className="w-3 h-3 mr-1" />
                          Light On
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="border-t border-gray-200 pt-4">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Door Status:</span>
                      <span className="font-medium text-gray-900 capitalize">
                        {toilet.door_status}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm mt-2">
                      <span className="text-gray-600">Last Maintenance:</span>
                      <span className="font-medium text-gray-900">
                        {new Date(toilet.last_maintenance).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Technical Specifications */}
      <section className="py-16 bg-gradient-to-r from-blue-600 to-purple-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h3 className="text-3xl font-bold text-white mb-4">
              Technical Specifications
            </h3>
            <p className="text-lg text-blue-100">
              Built with modern IoT technology and robust hardware
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-white bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Settings className="w-8 h-8 text-white" />
              </div>
              <h4 className="text-lg font-semibold text-white mb-2">
                Arduino Uno
              </h4>
              <p className="text-blue-100 text-sm">
                Microcontroller for sensor management and servo control
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-white bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Wifi className="w-8 h-8 text-white" />
              </div>
              <h4 className="text-lg font-semibold text-white mb-2">
                10 GSM Modules
              </h4>
              <p className="text-blue-100 text-sm">
                Individual cellular communication for each toilet unit
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-white bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-4">
                <CreditCard className="w-8 h-8 text-white" />
              </div>
              <h4 className="text-lg font-semibold text-white mb-2">
                RFID Reader
              </h4>
              <p className="text-blue-100 text-sm">
                Contactless card payment system for quick access
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-white bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Zap className="w-8 h-8 text-white" />
              </div>
              <h4 className="text-lg font-semibold text-white mb-2">
                30 Servo Motors
              </h4>
              <p className="text-blue-100 text-sm">
                3 per unit: door control, toilet flush, and perfume spray
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h3 className="text-3xl font-bold text-gray-900 mb-4">
            Affordable Pricing
          </h3>
          <p className="text-lg text-gray-600 mb-12">
            Premium restroom facilities at an accessible price
          </p>

          <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl p-8 max-w-md mx-auto">
            <div className="text-6xl font-bold text-gray-900 mb-2">200</div>
            <div className="text-xl text-gray-600 mb-6">RWF per use</div>
            <div className="space-y-3 text-left">
              <div className="flex items-center">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
                <span className="text-gray-700">Automated door access</span>
              </div>
              <div className="flex items-center">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
                <span className="text-gray-700">Motion sensor activation</span>
              </div>
              <div className="flex items-center">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
                <span className="text-gray-700">Automatic flush system</span>
              </div>
              <div className="flex items-center">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
                <span className="text-gray-700">Perfume spray included</span>
              </div>
              <div className="flex items-center">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
                <span className="text-gray-700">LED lighting control</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-8">
            <div>
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
                  <img
                    src="https://ucarecdn.com/43c4bd53-53b3-4a13-a0bc-3a720325f2f6/-/format/auto/"
                    alt="SmartenGo Logo"
                    className="w-8 h-8 object-contain"
                  />
                </div>
                <span className="text-xl font-bold">SmartenGo</span>
              </div>
              <p className="text-gray-400">
                Revolutionizing restroom experiences with IoT technology,
                automated controls, and seamless payment integration.
              </p>
            </div>

            <div>
              <h4 className="text-lg font-semibold mb-4">Features</h4>
              <ul className="space-y-2 text-gray-400">
                <li>• 10 Individual toilet units</li>
                <li>• Arduino-based control system</li>
                <li>• Motion sensor detection</li>
                <li>• Multiple payment methods</li>
                <li>• Mobile app integration</li>
                <li>• Real-time monitoring</li>
              </ul>
            </div>

            <div>
              <h4 className="text-lg font-semibold mb-4">Contact</h4>
              <div className="space-y-2 text-gray-400">
                <p>Admin: impanohavillah@gmail.com</p>
                <p>Cost: 200 RWF per use</p>
                <p>10 Locations available</p>
                <p>Available 24/7</p>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2024 SmartenGo. Built with modern IoT technology.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
