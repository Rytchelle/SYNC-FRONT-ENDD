import React, { useState, useEffect } from 'react';
import { Header, Sidebar } from '../../components/layout';
import { Button, Chip } from '@mui/material';
import type { ChipProps } from '@mui/material/Chip';
import { useNavigate } from 'react-router-dom';
import {
  FaIndustry, FaUsers, FaChartLine, FaCog, FaTools, FaCheckCircle,
  FaExclamationTriangle, FaClock, FaBuilding, FaDollarSign, FaArrowUp,
  FaEye, FaPlus
} from 'react-icons/fa';
import { BasicChart } from '../../components/charts';

interface DashboardStats {
  totalMachines: number;
  operatingMachines: number;
  maintenanceMachines: number;
  totalEmployees: number;
  activeEmployees: number;
  averageOEE: number;
  totalDepartments: number;
  activeDepartments: number;
  totalBudget: number;
  monthlyProduction: number;
}

interface RecentActivity {
  id: number;
  type: 'machine' | 'employee' | 'department' | 'alert';
  title: string;
  description: string;
  time: string;
  status: 'success' | 'warning' | 'error' | 'info';
}

const Dashboard: React.FC = () => {
  console.log('Dashboard component is rendering');

  const navigate = useNavigate();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem("theme");
      if (saved) return saved === "dark";
      return window.matchMedia("(prefers-color-scheme: dark)").matches;
    } catch {
      return false;
    }
  });

  const [stats] = useState<DashboardStats>({
    totalMachines: 24,
    operatingMachines: 18,
    maintenanceMachines: 3,
    totalEmployees: 156,
    activeEmployees: 142,
    averageOEE: 87,
    totalDepartments: 8,
    activeDepartments: 7,
    totalBudget: 2500000,
    monthlyProduction: 12500
  });

  const [recentActivities] = useState<RecentActivity[]>([
    {
      id: 1,
      type: 'machine',
      title: 'Máquina Corte Laser',
      description: 'Iniciou operação - Turno Manhã',
      time: '2 min atrás',
      status: 'success'
    },
    {
      id: 2,
      type: 'employee',
      title: 'João Silva',
      description: 'Entrou no sistema - Login realizado',
      time: '5 min atrás',
      status: 'info'
    },
    {
      id: 3,
      type: 'alert',
      title: 'Alerta de Manutenção',
      description: 'Prensa Hidráulica precisa de manutenção preventiva',
      time: '15 min atrás',
      status: 'warning'
    },
    {
      id: 4,
      type: 'department',
      title: 'Departamento Produção',
      description: 'Meta mensal atingida - 105% da meta',
      time: '1 hora atrás',
      status: 'success'
    },
    {
      id: 5,
      type: 'machine',
      title: 'Injetora Plástica',
      description: 'Parada programada - Manutenção',
      time: '2 horas atrás',
      status: 'warning'
    }
  ]);

  const [currentTime, setCurrentTime] = useState(new Date());

  const chartData = {
    production: [
      { label: 'Jan', value: 1200, color: '#3B82F6' },
      { label: 'Fev', value: 1350, color: '#10B981' },
      { label: 'Mar', value: 1100, color: '#F59E0B' },
      { label: 'Abr', value: 1600, color: '#EF4444' },
      { label: 'Mai', value: 1450, color: '#8B5CF6' },
      { label: 'Jun', value: 1800, color: '#06B6D4' }
    ],
    departments: [
      { label: 'Produção', value: 45, color: '#3B82F6' },
      { label: 'Manutenção', value: 25, color: '#10B981' },
      { label: 'Qualidade', value: 20, color: '#F59E0B' },
      { label: 'Logística', value: 10, color: '#EF4444' }
    ],
    machines: [
      { label: 'Operando', value: 18, color: '#10B981' },
      { label: 'Manutenção', value: 3, color: '#F59E0B' },
      { label: 'Parada', value: 3, color: '#EF4444' }
    ]
  };

  console.log('Chart data:', chartData);



  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Sincronizar com o tema do Header
  useEffect(() => {
    const checkTheme = () => {
      const isDark = document.documentElement.classList.contains('dark');
      setIsDarkMode(isDark);
    };

    // Verificar tema inicial
    checkTheme();

    // Observar mudanças no tema
    const observer = new MutationObserver(checkTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class']
    });

    // Também escutar mudanças no localStorage
    const handleStorageChange = () => {
      checkTheme();
    };
    window.addEventListener('storage', handleStorageChange);

    return () => {
      observer.disconnect();
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const getStatusColor = (status: string): ChipProps['color'] => {
    switch (status) {
      case 'success': return 'success';
      case 'warning': return 'warning';
      case 'error': return 'error';
      case 'info': return 'info';
      default: return 'default';
    }
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'machine': return <FaIndustry />;
      case 'employee': return <FaUsers />;
      case 'department': return <FaBuilding />;
      case 'alert': return <FaExclamationTriangle />;
      default: return <FaChartLine />;
    }
  };

  const handleNavigation = (path: string) => {
    navigate(path);
  };

  return (
    <div className="w-screen min-h-screen" style={{ background: 'var(--bg-gradient)' }}>
      <Header />
      <Sidebar
        isCollapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
      />
      <main className={`transition-all duration-300 pt-16 ${sidebarCollapsed ? 'ml-16' : 'ml-64'
        }`}>
        <div className="p-6 min-h-screen" style={{ background: 'var(--bg-gradient)' }}>

          {/* Monday.com Style Dashboard */}
          <div className="space-y-8">
            {/* Header Section */}
            <div className={`rounded-2xl shadow-sm border p-8 ${isDarkMode ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"
              }`}>
              <div className="flex items-center justify-between">
                <div>
                  <h1 className={`text-3xl font-bold mb-2 ${isDarkMode ? "text-white" : "text-gray-900"
                    }`}>Dashboard</h1>
                  <p className={`text-base ${isDarkMode ? "text-gray-400" : "text-gray-600"
                    }`}>Visão geral do sistema de produção</p>
                </div>
                <div className={`flex items-center gap-8 text-sm ${isDarkMode ? "text-gray-400" : "text-gray-600"
                  }`}>
                  <div className="flex items-center gap-3">
                    <FaClock className="text-blue-600 text-base" />
                    <span className="font-medium">{currentTime.toLocaleTimeString('pt-BR')}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <FaCheckCircle className="text-green-500 text-base" />
                    <span className="font-medium">Sistema Operacional</span>
                  </div>
                </div>
              </div>
            </div>

            {/* KPI Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              <div className={`rounded-2xl shadow-sm border-2 p-8 hover:shadow-lg transition-all duration-300 ${isDarkMode ? "bg-gray-800" : "bg-white"
                }`} style={{
                  borderColor: isDarkMode ? '#3b82f6' : '#3b82f6'
                }}>
                <div className="flex items-start justify-between mb-6">
                  <div className="flex-1">
                    <p className={`text-sm font-semibold mb-3 uppercase tracking-wide ${isDarkMode ? "text-gray-400" : "text-gray-600"
                      }`}>Máquinas Ativas</p>
                    <p className={`text-4xl font-bold mb-3 ${isDarkMode ? "text-white" : "text-gray-900"
                      }`}>{stats.operatingMachines}/{stats.totalMachines}</p>
                    <div className="flex items-center gap-2 text-sm text-green-600 font-medium">
                      <FaArrowUp className="text-green-600" />
                      <span>+2 este mês</span>
                    </div>
                  </div>
                  <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${isDarkMode ? "bg-blue-900/30" : "bg-blue-100"
                    }`}>
                    <FaIndustry className={`text-2xl ${isDarkMode ? "text-blue-400" : "text-blue-600"
                      }`} />
                  </div>
                </div>
              </div>

              <div className={`rounded-2xl shadow-sm border-2 p-8 hover:shadow-lg transition-all duration-300 ${isDarkMode ? "bg-gray-800" : "bg-white"
                }`} style={{
                  borderColor: isDarkMode ? '#10b981' : '#10b981'
                }}>
                <div className="flex items-start justify-between mb-6">
                  <div className="flex-1">
                    <p className={`text-sm font-semibold mb-3 uppercase tracking-wide ${isDarkMode ? "text-gray-400" : "text-gray-600"
                      }`}>Funcionários Ativos</p>
                    <p className={`text-4xl font-bold mb-3 ${isDarkMode ? "text-white" : "text-gray-900"
                      }`}>{stats.activeEmployees}/{stats.totalEmployees}</p>
                    <div className="flex items-center gap-2 text-sm text-green-600 font-medium">
                      <FaArrowUp className="text-green-600" />
                      <span>+5 este mês</span>
                    </div>
                  </div>
                  <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${isDarkMode ? "bg-green-900/30" : "bg-green-100"
                    }`}>
                    <FaUsers className={`text-2xl ${isDarkMode ? "text-green-400" : "text-green-600"
                      }`} />
                  </div>
                </div>
              </div>

              <div className={`rounded-2xl shadow-sm border-2 p-8 hover:shadow-lg transition-all duration-300 ${isDarkMode ? "bg-gray-800" : "bg-white"
                }`} style={{
                  borderColor: isDarkMode ? '#f97316' : '#f97316'
                }}>
                <div className="flex items-start justify-between mb-6">
                  <div className="flex-1">
                    <p className={`text-sm font-semibold mb-3 uppercase tracking-wide ${isDarkMode ? "text-gray-400" : "text-gray-600"
                      }`}>OEE Médio</p>
                    <p className={`text-4xl font-bold mb-3 ${isDarkMode ? "text-white" : "text-gray-900"
                      }`}>{stats.averageOEE}%</p>
                    <div className="flex items-center gap-2 text-sm text-green-600 font-medium">
                      <FaArrowUp className="text-green-600" />
                      <span>+3.2% vs mês anterior</span>
                    </div>
                  </div>
                  <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${isDarkMode ? "bg-yellow-900/30" : "bg-yellow-100"
                    }`}>
                    <FaChartLine className={`text-2xl ${isDarkMode ? "text-yellow-400" : "text-yellow-600"
                      }`} />
                  </div>
                </div>
              </div>

              <div className={`rounded-2xl shadow-sm border-2 p-8 hover:shadow-lg transition-all duration-300 ${isDarkMode ? "bg-gray-800" : "bg-white"
                }`} style={{
                  borderColor: isDarkMode ? '#8b5cf6' : '#8b5cf6'
                }}>
                <div className="flex items-start justify-between mb-6">
                  <div className="flex-1">
                    <p className={`text-sm font-semibold mb-3 uppercase tracking-wide ${isDarkMode ? "text-gray-400" : "text-gray-600"
                      }`}>Produção Mensal</p>
                    <p className={`text-4xl font-bold mb-3 ${isDarkMode ? "text-white" : "text-gray-900"
                      }`}>{stats.monthlyProduction.toLocaleString()}</p>
                    <div className="flex items-center gap-2 text-sm text-green-600 font-medium">
                      <FaArrowUp className="text-green-600" />
                      <span>+8.5% vs mês anterior</span>
                    </div>
                  </div>
                  <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${isDarkMode ? "bg-purple-900/30" : "bg-purple-100"
                    }`}>
                    <FaCog className={`text-2xl ${isDarkMode ? "text-purple-400" : "text-purple-600"
                      }`} />
                  </div>
                </div>
              </div>
            </div>

            {/* Secondary Metrics Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className={`rounded-2xl shadow-sm border p-8 hover:shadow-lg transition-all duration-300 ${isDarkMode ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"
                }`}>
                <div className="flex items-center gap-6">
                  <div className={`w-20 h-20 rounded-2xl flex items-center justify-center ${isDarkMode ? "bg-orange-900/30" : "bg-orange-100"
                    }`}>
                    <FaTools className={`text-2xl ${isDarkMode ? "text-orange-400" : "text-orange-600"
                      }`} />
                  </div>
                  <div className="flex-1">
                    <h3 className={`text-sm font-semibold mb-3 uppercase tracking-wide ${isDarkMode ? "text-gray-400" : "text-gray-600"
                      }`}>Em Manutenção</h3>
                    <p className={`text-3xl font-bold mb-2 ${isDarkMode ? "text-white" : "text-gray-900"
                      }`}>{stats.maintenanceMachines}</p>
                    <p className={`text-sm font-medium ${isDarkMode ? "text-gray-400" : "text-gray-600"
                      }`}>Máquinas</p>
                  </div>
                </div>
              </div>

              <div className={`rounded-2xl shadow-sm border p-8 hover:shadow-lg transition-all duration-300 ${isDarkMode ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"
                }`}>
                <div className="flex items-center gap-6">
                  <div className={`w-20 h-20 rounded-2xl flex items-center justify-center ${isDarkMode ? "bg-blue-900/30" : "bg-blue-100"
                    }`}>
                    <FaBuilding className={`text-2xl ${isDarkMode ? "text-blue-400" : "text-blue-600"
                      }`} />
                  </div>
                  <div className="flex-1">
                    <h3 className={`text-sm font-semibold mb-3 uppercase tracking-wide ${isDarkMode ? "text-gray-400" : "text-gray-600"
                      }`}>Departamentos</h3>
                    <p className={`text-3xl font-bold mb-2 ${isDarkMode ? "text-white" : "text-gray-900"
                      }`}>{stats.activeDepartments}/{stats.totalDepartments}</p>
                    <p className={`text-sm font-medium ${isDarkMode ? "text-gray-400" : "text-gray-600"
                      }`}>Ativos</p>
                  </div>
                </div>
              </div>

              <div className={`rounded-2xl shadow-sm border p-8 hover:shadow-lg transition-all duration-300 ${isDarkMode ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"
                }`}>
                <div className="flex items-center gap-6">
                  <div className={`w-20 h-20 rounded-2xl flex items-center justify-center ${isDarkMode ? "bg-green-900/30" : "bg-green-100"
                    }`}>
                    <FaDollarSign className={`text-2xl ${isDarkMode ? "text-green-400" : "text-green-600"
                      }`} />
                  </div>
                  <div className="flex-1">
                    <h3 className={`text-sm font-semibold mb-3 uppercase tracking-wide ${isDarkMode ? "text-gray-400" : "text-gray-600"
                      }`}>Orçamento</h3>
                    <p className={`text-3xl font-bold mb-2 ${isDarkMode ? "text-white" : "text-gray-900"
                      }`}>R$ {(stats.totalBudget / 1000000).toFixed(1)}M</p>
                    <p className={`text-sm font-medium ${isDarkMode ? "text-gray-400" : "text-gray-600"
                      }`}>Total Anual</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Charts and Analytics Section */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
            <div className={`rounded-2xl shadow-sm border p-8 hover:shadow-lg transition-all duration-300 ${isDarkMode ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"
              }`}>
              <h3 className={`text-xl font-bold mb-6 ${isDarkMode ? "text-white" : "text-gray-900"
                }`}>Produção Mensal</h3>
              <BasicChart
                title=""
                data={chartData.production}
                type="bar"
                height={200}
              />
            </div>
            <div className={`rounded-2xl shadow-sm border p-8 hover:shadow-lg transition-all duration-300 ${isDarkMode ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"
              }`}>
              <h3 className={`text-xl font-bold mb-6 ${isDarkMode ? "text-white" : "text-gray-900"
                }`}>Distribuição por Departamento</h3>
              <BasicChart
                title=""
                data={chartData.departments}
                type="pie"
                height={200}
              />
            </div>
            <div className={`rounded-2xl shadow-sm border p-8 hover:shadow-lg transition-all duration-300 ${isDarkMode ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"
              }`}>
              <h3 className={`text-xl font-bold mb-6 ${isDarkMode ? "text-white" : "text-gray-900"
                }`}>Status das Máquinas</h3>
              <BasicChart
                title=""
                data={chartData.machines}
                type="bar"
                height={200}
              />
            </div>
          </div>

          {/* Bottom Section - Activities and Actions */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Activities Section */}
            <div className="lg:col-span-2">
              <div className={`rounded-2xl shadow-sm border p-8 hover:shadow-lg transition-all duration-300 ${isDarkMode ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"
                }`}>
                <div className="flex items-center justify-between mb-8">
                  <h3 className={`text-xl font-bold ${isDarkMode ? "text-white" : "text-gray-900"
                    }`}>Atividades Recentes</h3>
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<FaEye />}
                    sx={{
                      color: 'white',
                      backgroundColor: 'var(--primary)',
                      borderColor: 'var(--primary)',
                      fontSize: '0.875rem',
                      textTransform: 'none',
                      borderRadius: '12px',
                      px: 3,
                      py: 1,
                      transform: 'translateY(0)',
                      transition: 'transform 0.2s ease, background-color 0.2s ease, box-shadow 0.2s ease',
                      '&:hover': {
                        backgroundColor: 'var(--primary-dark)',
                        borderColor: 'var(--primary-dark)',
                        color: 'white',
                        transform: 'translateY(-2px)',
                        boxShadow: '0 6px 12px rgba(0, 0, 0, 0.15)',
                      },
                    }}
                  >
                    Ver Todas
                  </Button>
                </div>

                <div className="space-y-6">
                  {recentActivities.map((activity) => (
                    <div key={activity.id} className={`flex items-start gap-6 p-6 rounded-2xl transition-colors ${isDarkMode ? "bg-gray-700/30 hover:bg-gray-700/50" : "bg-gray-50 hover:bg-gray-100"
                      }`}>
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 ${activity.status === 'success' ? (isDarkMode ? 'bg-green-900/30' : 'bg-green-100') :
                          activity.status === 'warning' ? (isDarkMode ? 'bg-yellow-900/30' : 'bg-yellow-100') :
                            activity.status === 'error' ? (isDarkMode ? 'bg-red-900/30' : 'bg-red-100') :
                              (isDarkMode ? 'bg-blue-900/30' : 'bg-blue-100')
                        }`}>
                        <div className={`text-lg ${activity.status === 'success' ? (isDarkMode ? 'text-green-400' : 'text-green-600') :
                            activity.status === 'warning' ? (isDarkMode ? 'text-yellow-400' : 'text-yellow-600') :
                              activity.status === 'error' ? (isDarkMode ? 'text-red-400' : 'text-red-600') :
                                (isDarkMode ? 'text-blue-400' : 'text-blue-600')
                          }`}>
                          {getActivityIcon(activity.type)}
                        </div>
                      </div>

                      <div className="flex-1 min-w-0">
                        <h4 className={`font-semibold mb-2 text-lg ${isDarkMode ? "text-white" : "text-gray-900"
                          }`}>{activity.title}</h4>
                        <p className={`text-sm mb-3 ${isDarkMode ? "text-gray-400" : "text-gray-600"
                          }`}>{activity.description}</p>
                        <div className="flex items-center gap-4">
                          <span className={`text-xs font-medium ${isDarkMode ? "text-gray-400" : "text-gray-600"
                            }`}>{activity.time}</span>
                          <Chip
                            label={activity.status === 'success' ? 'Sucesso' :
                              activity.status === 'warning' ? 'Aviso' :
                                activity.status === 'error' ? 'Erro' : 'Info'}
                            color={getStatusColor(activity.status)}
                            size="small"
                            sx={{ fontSize: '0.75rem', height: '24px', borderRadius: '8px' }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Actions and Status Section */}
            <div className="space-y-8">
              {/* Quick Actions */}
              <div className={`rounded-2xl shadow-sm border p-8 hover:shadow-lg transition-all duration-300 ${isDarkMode ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"
                }`}>
                <h3 className={`text-xl font-bold mb-6 ${isDarkMode ? "text-white" : "text-gray-900"
                  }`}>Ações Rápidas</h3>
                <div className="space-y-4">
                  <Button
                    variant="contained"
                    startIcon={<FaPlus />}
                    fullWidth
                    onClick={() => handleNavigation('/management/maquinas')}
                    sx={{
                      backgroundColor: 'var(--primary)',
                      color: 'white',
                      fontSize: '0.875rem',
                      textTransform: 'none',
                      py: 2,
                      borderRadius: '12px',
                      '&:hover': {
                        backgroundColor: 'var(--primary-dark)',
                      },
                    }}
                  >
                    Nova Máquina
                  </Button>

                  <Button
                    variant="outlined"
                    startIcon={<FaUsers />}
                    fullWidth
                    onClick={() => handleNavigation('/management/funcionarios')}
                    sx={{
                      color: 'var(--primary)',
                      borderColor: 'var(--primary)',
                      fontSize: '0.875rem',
                      textTransform: 'none',
                      py: 2,
                      borderRadius: '12px',
                      '&:hover': {
                        backgroundColor: 'var(--primary)',
                        color: 'white',
                        borderColor: 'var(--primary)',
                      },
                    }}
                  >
                    Adicionar Funcionário
                  </Button>

                  <Button
                    variant="outlined"
                    startIcon={<FaBuilding />}
                    fullWidth
                    onClick={() => handleNavigation('/management/departamentos')}
                    sx={{
                      color: 'var(--primary)',
                      borderColor: 'var(--primary)',
                      fontSize: '0.875rem',
                      textTransform: 'none',
                      py: 2,
                      borderRadius: '12px',
                      '&:hover': {
                        backgroundColor: 'var(--primary)',
                        color: 'white',
                        borderColor: 'var(--primary)',
                      },
                    }}
                  >
                    Novo Departamento
                  </Button>

                  <Button
                    variant="outlined"
                    startIcon={<FaChartLine />}
                    fullWidth
                    onClick={() => handleNavigation('/dashboard/relatorios')}
                    sx={{
                      color: 'var(--primary)',
                      borderColor: 'var(--primary)',
                      fontSize: '0.875rem',
                      textTransform: 'none',
                      py: 2,
                      borderRadius: '12px',
                      '&:hover': {
                        backgroundColor: 'var(--primary)',
                        color: 'white',
                        borderColor: 'var(--primary)',
                      },
                    }}
                  >
                    Gerar Relatório
                  </Button>
                </div>
              </div>

              {/* System Status */}
              <div className={`rounded-2xl shadow-sm border p-8 hover:shadow-lg transition-all duration-300 ${isDarkMode ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"
                }`}>
                <h3 className={`text-xl font-bold mb-6 ${isDarkMode ? "text-white" : "text-gray-900"
                  }`}>Status do Sistema</h3>
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <span className={`text-sm font-medium ${isDarkMode ? "text-gray-400" : "text-gray-600"
                      }`}>Servidor</span>
                    <Chip label="Online" color="success" size="small" sx={{ fontSize: '0.75rem', height: '24px', borderRadius: '8px' }} />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className={`text-sm font-medium ${isDarkMode ? "text-gray-400" : "text-gray-600"
                      }`}>Banco de Dados</span>
                    <Chip label="Conectado" color="success" size="small" sx={{ fontSize: '0.75rem', height: '24px', borderRadius: '8px' }} />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className={`text-sm font-medium ${isDarkMode ? "text-gray-400" : "text-gray-600"
                      }`}>Backup</span>
                    <Chip label="Atualizado" color="success" size="small" sx={{ fontSize: '0.75rem', height: '24px', borderRadius: '8px' }} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;

