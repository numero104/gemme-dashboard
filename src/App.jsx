import React, { useState, useEffect } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, TrendingDown, DollarSign, ShoppingCart, MousePointer, Eye, LayoutDashboard, Target, BarChart3, Settings, FileText, Bell, Calendar, LogOut } from 'lucide-react';

const GOOGLE_SHEET_URL = 'https://docs.google.com/spreadsheets/d/1so0pDo1Fuya2U2vUfJ4IUtpT5wg0RL45jGhJ6KLoNxE/gviz/tq?tqx=out:json&sheet=Blend';

const PLATFORM_COLORS = {
  'facebook-ads': '#1877F2',
  'meta-ads': '#1877F2',
  'google-ads': '#4285F4',
  'google': '#4285F4',
  'pinterest-ads': '#E60023',
  'pinterest': '#E60023',
  'microsoft-ads': '#00A4EF',
  'microsoft': '#00A4EF'
};

const PaidDashboard = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeMenu, setActiveMenu] = useState('dashboard');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const response = await fetch(GOOGLE_SHEET_URL);
      const text = await response.text();
      const json = JSON.parse(text.substring(47).slice(0, -2));
      
      const rows = json.table.rows.slice(1);
      const parsedData = rows.map(row => ({
        platform: row.c[0]?.v || '',
        date: row.c[1]?.v || '',
        campaign: row.c[2]?.v || '',
        adset: row.c[3]?.v || '',
        ad: row.c[4]?.v || '',
        spend: parseFloat(row.c[5]?.v || 0),
        purchases: parseFloat(row.c[6]?.v || 0),
        revenue: parseFloat(row.c[7]?.v || 0),
        impressions: parseFloat(row.c[8]?.v || 0),
        clicks: parseFloat(row.c[9]?.v || 0),
        outboundClicks: parseFloat(row.c[10]?.v || 0),
        leads: parseFloat(row.c[11]?.v || 0),
        addsToCarts: parseFloat(row.c[12]?.v || 0)
      }));
      
      setData(parsedData);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching data:', error);
      setLoading(false);
    }
  };

  const getMonthData = () => {
    const currentMonth = new Date().getMonth() + 1;
    return data.filter(row => {
      if (!row.date) return false;
      const rowDate = new Date(row.date);
      return rowDate.getMonth() + 1 === currentMonth;
    });
  };

  const monthData = getMonthData();

  const calculateKPIs = () => {
    const totalSpend = monthData.reduce((sum, row) => sum + row.spend, 0);
    const totalRevenue = monthData.reduce((sum, row) => sum + row.revenue, 0);
    const totalPurchases = monthData.reduce((sum, row) => sum + row.purchases, 0);
    const totalClicks = monthData.reduce((sum, row) => sum + row.clicks, 0);
    const totalImpressions = monthData.reduce((sum, row) => sum + row.impressions, 0);
    const totalAddsToCarts = monthData.reduce((sum, row) => sum + row.addsToCarts, 0);

    return {
      spend: totalSpend,
      revenue: totalRevenue,
      roas: totalSpend > 0 ? totalRevenue / totalSpend : 0,
      purchases: totalPurchases,
      ctr: totalImpressions > 0 ? (totalClicks / totalImpressions) * 100 : 0,
      cpc: totalClicks > 0 ? totalSpend / totalClicks : 0,
      addsToCarts: totalAddsToCarts,
      impressions: totalImpressions
    };
  };

  const getByPlatform = () => {
    const platformStats = {};
    monthData.forEach(row => {
      const platform = row.platform.toLowerCase();
      if (!platformStats[platform]) {
        platformStats[platform] = { spend: 0, revenue: 0, clicks: 0, impressions: 0, purchases: 0 };
      }
      platformStats[platform].spend += row.spend;
      platformStats[platform].revenue += row.revenue;
      platformStats[platform].clicks += row.clicks;
      platformStats[platform].impressions += row.impressions;
      platformStats[platform].purchases += row.purchases;
    });

    return Object.entries(platformStats).map(([name, stats]) => ({
      name: name === 'facebook-ads' ? 'Meta Ads' : 
            name === 'google' ? 'Google Ads' :
            name === 'pinterest' ? 'Pinterest Ads' :
            name === 'microsoft' ? 'Microsoft Ads' : name,
      ...stats,
      roas: stats.spend > 0 ? stats.revenue / stats.spend : 0,
      ctr: stats.impressions > 0 ? (stats.clicks / stats.impressions) * 100 : 0
    }));
  };

  const getDailyData = () => {
    const dailyStats = {};
    monthData.forEach(row => {
      const date = new Date(row.date).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' });
      if (!dailyStats[date]) {
        dailyStats[date] = { date, spend: 0, revenue: 0, purchases: 0 };
      }
      dailyStats[date].spend += row.spend;
      dailyStats[date].revenue += row.revenue;
      dailyStats[date].purchases += row.purchases;
    });

    return Object.values(dailyStats).sort((a, b) => {
      const [dayA, monthA] = a.date.split('/');
      const [dayB, monthB] = b.date.split('/');
      return new Date(2025, monthA - 1, dayA) - new Date(2025, monthB - 1, dayB);
    });
  };

  const kpis = calculateKPIs();
  const platformData = getByPlatform();
  const dailyData = getDailyData();

  const menuItems = [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Vue d\'ensemble', badge: null },
    { id: 'campaigns', icon: Target, label: 'Campagnes', badge: null },
    { id: 'analytics', icon: BarChart3, label: 'Analyses', badge: null },
    { id: 'reports', icon: FileText, label: 'Rapports', badge: null },
    { id: 'calendar', icon: Calendar, label: 'Calendrier', badge: null },
    { id: 'alerts', icon: Bell, label: 'Alertes', badge: '3' },
  ];

  const MenuItem = ({ item }) => {
    const Icon = item.icon;
    const isActive = activeMenu === item.id;
    
    return (
      <button
        onClick={() => setActiveMenu(item.id)}
        className={`w-full flex items-center justify-between px-4 py-3 rounded-lg transition-all mb-1 ${
          isActive 
            ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-md' 
            : 'text-gray-600 hover:bg-gray-100'
        }`}
      >
        <div className="flex items-center gap-3">
          <Icon className="w-5 h-5" />
          <span className="font-medium">{item.label}</span>
        </div>
        {item.badge && (
          <span className={`text-xs px-2 py-0.5 rounded-full ${
            isActive ? 'bg-white/20 text-white' : 'bg-blue-100 text-blue-600'
          }`}>
            {item.badge}
          </span>
        )}
      </button>
    );
  };

  const KPICard = ({ title, value, format, icon: Icon, trend, color }) => (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-3">
        <div className={`p-3 rounded-lg ${color}`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
        {trend && (
          <div className={`flex items-center gap-1 text-sm ${trend > 0 ? 'text-green-600' : 'text-red-600'}`}>
            {trend > 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
            <span>{Math.abs(trend)}%</span>
          </div>
        )}
      </div>
      <div className="text-2xl font-bold text-gray-900 mb-1">
        {format === 'currency' ? `${value.toFixed(2)}€` :
         format === 'percentage' ? `${value.toFixed(2)}%` :
         format === 'number' ? value.toLocaleString('fr-FR') :
         value.toFixed(2)}
      </div>
      <div className="text-sm text-gray-600">{title}</div>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement des données...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="w-64 bg-white border-r border-gray-200 flex flex-col">
        {/* Logo & Client */}
        <div className="p-6 border-b border-gray-200">
          <div className="mb-4">
            <h2 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Numéro104
            </h2>
            <p className="text-xs text-gray-500 mt-1">Paid Media Dashboard</p>
          </div>
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-3">
            <p className="text-xs text-gray-500 mb-1">Client</p>
            <p className="font-semibold text-gray-900">Gemme Les Bijoux</p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4">
          <div className="mb-6">
            <p className="text-xs font-semibold text-gray-400 uppercase mb-3 px-4">Navigation</p>
            {menuItems.map((item) => (
              <MenuItem key={item.id} item={item} />
            ))}
          </div>
        </nav>

        {/* Bottom Section */}
        <div className="p-4 border-t border-gray-200">
          <button className="w-full flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors mb-2">
            <Settings className="w-5 h-5" />
            <span className="font-medium">Paramètres</span>
          </button>
          <button className="w-full flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
            <LogOut className="w-5 h-5" />
            <span className="font-medium">Déconnexion</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        <div className="p-8">
          {/* Header */}
          <div className="mb-8">
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Vue d'ensemble</h1>
                <p className="text-gray-600">Février 2025 • Données mises à jour en temps réel</p>
              </div>
              <div className="flex gap-3">
                <select className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
                  <option>Février 2025</option>
                  <option>Janvier 2025</option>
                  <option>Décembre 2024</option>
                </select>
                <button className="px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg text-sm font-medium hover:shadow-md transition-shadow">
                  Exporter
                </button>
              </div>
            </div>
          </div>

          {/* KPIs */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <KPICard 
              title="Dépenses totales" 
              value={kpis.spend} 
              format="currency"
              icon={DollarSign}
              color="bg-gradient-to-br from-blue-500 to-blue-600"
            />
            <KPICard 
              title="ROAS" 
              value={kpis.roas} 
              format="number"
              icon={TrendingUp}
              trend={12}
              color="bg-gradient-to-br from-green-500 to-green-600"
            />
            <KPICard 
              title="Conversions" 
              value={kpis.purchases} 
              format="number"
              icon={ShoppingCart}
              color="bg-gradient-to-br from-purple-500 to-purple-600"
            />
            <KPICard 
              title="CTR" 
              value={kpis.ctr} 
              format="percentage"
              icon={MousePointer}
              color="bg-gradient-to-br from-pink-500 to-pink-600"
            />
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Daily Performance */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Performances quotidiennes</h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={dailyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                    formatter={(value) => `${value.toFixed(2)}€`}
                  />
                  <Legend />
                  <Line type="monotone" dataKey="spend" stroke="#3b82f6" strokeWidth={2} name="Dépenses" dot={{ r: 4 }} />
                  <Line type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={2} name="CA" dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Platform Distribution */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Répartition par plateforme</h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={platformData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="spend"
                  >
                    {platformData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={PLATFORM_COLORS[entry.name.toLowerCase()] || '#999'} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => `${value.toFixed(2)}€`} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Platform Details Table */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Détails par plateforme</h3>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Plateforme</th>
                    <th className="text-right py-3 px-4 text-sm font-semibold text-gray-600">Dépenses</th>
                    <th className="text-right py-3 px-4 text-sm font-semibold text-gray-600">CA</th>
                    <th className="text-right py-3 px-4 text-sm font-semibold text-gray-600">ROAS</th>
                    <th className="text-right py-3 px-4 text-sm font-semibold text-gray-600">Conversions</th>
                    <th className="text-right py-3 px-4 text-sm font-semibold text-gray-600">CTR</th>
                    <th className="text-right py-3 px-4 text-sm font-semibold text-gray-600">Impressions</th>
                  </tr>
                </thead>
                <tbody>
                  {platformData.map((platform, idx) => (
                    <tr key={idx} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <div 
                            className="w-3 h-3 rounded-full" 
                            style={{ backgroundColor: PLATFORM_COLORS[platform.name.toLowerCase()] || '#999' }}
                          />
                          <span className="font-medium text-gray-900">{platform.name}</span>
                        </div>
                      </td>
                      <td className="text-right py-3 px-4 text-gray-900">{platform.spend.toFixed(2)}€</td>
                      <td className="text-right py-3 px-4 text-gray-900">{platform.revenue.toFixed(2)}€</td>
                      <td className="text-right py-3 px-4">
                        <span className={`font-semibold ${platform.roas > 2 ? 'text-green-600' : platform.roas > 1 ? 'text-yellow-600' : 'text-red-600'}`}>
                          {platform.roas.toFixed(2)}
                        </span>
                      </td>
                      <td className="text-right py-3 px-4 text-gray-900">{platform.purchases}</td>
                      <td className="text-right py-3 px-4 text-gray-900">{platform.ctr.toFixed(2)}%</td>
                      <td className="text-right py-3 px-4 text-gray-600">{platform.impressions.toLocaleString('fr-FR')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaidDashboard;