import React, { useState, useEffect } from 'react';
import { Header, Sidebar } from '../../components/layout';
import { Card, CardContent, Button, Dialog, DialogTitle, DialogContent, DialogActions, TextField, FormControl, InputLabel, Select, MenuItem, Chip } from '@mui/material';
import {
  FaUsers, FaChartLine, FaPlus, FaEdit, FaTrash, FaEye,
  FaUserTie, FaUserCog, FaFilter, FaMapMarkerAlt, FaDollarSign, FaCalendarAlt,
  FaBuilding, FaTools, FaIndustry
} from 'react-icons/fa';
import CUDModal from '../../components/forms/CUDModal';
import { 
  departments, 
  departmentFields, 
  sectorFields, 
  getDepartmentIcon 
} from '../../data/departamentosData';
import type { Department } from '../../data/departamentosData';



const Departamentos: React.FC = () => {
  console.log('Departamentos component is rendering');
  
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
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedDepartment, setSelectedDepartment] = useState<Department | null>(null);
  const [showFormModal, setShowFormModal] = useState(false);
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
  const [selectedDepartmentForEdit, setSelectedDepartmentForEdit] = useState<Department | null>(null);
  const [showSectorModal, setShowSectorModal] = useState(false);



  const handleSubmitDepartment = (data: Record<string, any>) => {
    console.log('Dados do departamento:', data);
    if (formMode === 'create') {
      console.log('Criando novo departamento');
    } else {
      console.log('Editando departamento:', selectedDepartmentForEdit?.name);
    }
    setShowFormModal(false);
  };



  const handleSubmitSector = (data: Record<string, any>) => {
    console.log('Dados do setor:', data);
    console.log('Criando novo setor para o departamento:', selectedDepartment?.name);
    setShowSectorModal(false);
  };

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

  
  const filteredDepartments = departments.filter(dept => {
    const matchesSearch = dept.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          dept.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || dept.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const activeDepartments = departments.filter(dept => dept.status === 'active').length;
  const maintenanceDepartments = departments.filter(dept => dept.status === 'maintenance').length;
  const totalEmployees = departments.reduce((sum, dept) => sum + dept.employees, 0);
  const totalBudget = departments.reduce((sum, dept) => sum + dept.budget, 0);



  const handleOpenCreate = () => {
    setFormMode('create');
    setSelectedDepartmentForEdit(null);
    setShowFormModal(true);
  };

  const handleOpenEdit = (department: Department) => {
    setFormMode('edit');
    setSelectedDepartmentForEdit(department);
    setShowFormModal(true);
  };

  const handleDeleteDepartment = () => {
    if (selectedDepartment) {
      console.log('Deletando departamento:', selectedDepartment.name);
      setSelectedDepartment(null);
    }
  };

  return (
    <div className="w-screen min-h-screen" style={{ background: 'var(--bg-gradient)' }}>
      <Header />
      <Sidebar 
        isCollapsed={sidebarCollapsed} 
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} 
      />
      <main className={`transition-all duration-300 pt-16 ${
        sidebarCollapsed ? 'ml-16' : 'ml-64'
      }`}>
        <div className="p-6 min-h-screen" style={{ background: 'var(--bg-gradient)' }}>
          {/* Monday.com Style Header */}
          <div className={`rounded-2xl shadow-sm border p-8 mb-8 ${
            isDarkMode ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"
          }`}>
            <div className="flex items-center justify-between">
              <div>
                <h1 className={`text-3xl font-bold mb-2 ${
                  isDarkMode ? "text-white" : "text-gray-900"
                }`}>Departamentos</h1>
                <p className={`text-base ${
                  isDarkMode ? "text-gray-400" : "text-gray-600"
                }`}>Gestão e monitoramento dos departamentos da empresa</p>
              </div>
            </div>
          </div>

          {/* Filtros */}
          <div className={`rounded-2xl shadow-sm border p-8 mb-8 hover:shadow-lg transition-all duration-300 ${
            isDarkMode ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"
          }`}>
            <h3 className={`text-xl font-bold mb-6 ${
              isDarkMode ? "text-white" : "text-gray-900"
            }`}>Filtros e Controles</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <TextField
                placeholder="Buscar departamentos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                size="small"
                fullWidth
                sx={{
                  '& .MuiOutlinedInput-root': {
                    backgroundColor: isDarkMode ? 'rgba(255, 255, 255, 0.1)' : 'white',
                    '&:hover': {
                      '& .MuiOutlinedInput-notchedOutline': {
                        borderColor: 'var(--primary)',
                      },
                    },
                  },
                }}
              />
              
              <FormControl size="small" fullWidth>
                <InputLabel sx={{ color: isDarkMode ? 'rgba(255, 255, 255, 0.7)' : 'inherit' }}>Status</InputLabel>
                <Select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  label="Status"
                  sx={{
                    backgroundColor: isDarkMode ? 'rgba(255, 255, 255, 0.1)' : 'white',
                    '&:hover': {
                      '& .MuiOutlinedInput-notchedOutline': {
                        borderColor: 'var(--primary)',
                      },
                    },
                  }}
                >
                  <MenuItem value="all">Todos</MenuItem>
                  <MenuItem value="active">Ativos</MenuItem>
                  <MenuItem value="inactive">Inativos</MenuItem>
                  <MenuItem value="maintenance">Em Manutenção</MenuItem>
                </Select>
              </FormControl>

              <Button
                variant="contained"
                startIcon={<FaPlus />}
                onClick={handleOpenCreate}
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
                Novo Departamento
              </Button>
            </div>
          </div>

          {/* KPI Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
            <div className={`rounded-2xl shadow-sm border-2 p-8 hover:shadow-lg transition-all duration-300 ${
              isDarkMode ? "bg-gray-800" : "bg-white"
            }`} style={{
              borderColor: isDarkMode ? '#3b82f6' : '#3b82f6'
            }}>
              <div className="flex items-start justify-between mb-6">
                <div className="flex-1">
                  <p className={`text-sm font-semibold mb-3 uppercase tracking-wide ${
                    isDarkMode ? "text-gray-400" : "text-gray-600"
                  }`}>Total de Departamentos</p>
                  <p className={`text-4xl font-bold mb-3 ${
                    isDarkMode ? "text-white" : "text-gray-900"
                  }`}>{departments.length}</p>
                  <div className="flex items-center gap-2 text-sm text-green-600 font-medium">
                    <span>{activeDepartments} ativos</span>
                  </div>
                </div>
                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${
                  isDarkMode ? "bg-blue-900/30" : "bg-blue-100"
                }`}>
                  <FaBuilding className={`text-2xl ${
                    isDarkMode ? "text-blue-400" : "text-blue-600"
                  }`} />
                </div>
              </div>
            </div>

            <div className={`rounded-2xl shadow-sm border-2 p-8 hover:shadow-lg transition-all duration-300 ${
              isDarkMode ? "bg-gray-800" : "bg-white"
            }`} style={{
              borderColor: isDarkMode ? '#10b981' : '#10b981'
            }}>
              <div className="flex items-start justify-between mb-6">
                <div className="flex-1">
                  <p className={`text-sm font-semibold mb-3 uppercase tracking-wide ${
                    isDarkMode ? "text-gray-400" : "text-gray-600"
                  }`}>Total de Funcionários</p>
                  <p className={`text-4xl font-bold mb-3 ${
                    isDarkMode ? "text-white" : "text-gray-900"
                  }`}>{totalEmployees}</p>
                  <div className="flex items-center gap-2 text-sm text-green-600 font-medium">
                    <span>+12 este mês</span>
                  </div>
                </div>
                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${
                  isDarkMode ? "bg-green-900/30" : "bg-green-100"
                }`}>
                  <FaUsers className={`text-2xl ${
                    isDarkMode ? "text-green-400" : "text-green-600"
                  }`} />
                </div>
              </div>
            </div>

            <div className={`rounded-2xl shadow-sm border-2 p-8 hover:shadow-lg transition-all duration-300 ${
              isDarkMode ? "bg-gray-800" : "bg-white"
            }`} style={{
              borderColor: isDarkMode ? '#f59e0b' : '#f59e0b'
            }}>
              <div className="flex items-start justify-between mb-6">
                <div className="flex-1">
                  <p className={`text-sm font-semibold mb-3 uppercase tracking-wide ${
                    isDarkMode ? "text-gray-400" : "text-gray-600"
                  }`}>Orçamento Total</p>
                  <p className={`text-4xl font-bold mb-3 ${
                    isDarkMode ? "text-white" : "text-gray-900"
                  }`}>R$ {(totalBudget / 1000).toFixed(0)}k</p>
                  <div className="flex items-center gap-2 text-sm text-green-600 font-medium">
                    <span>+5.2% vs mês anterior</span>
                  </div>
                </div>
                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${
                  isDarkMode ? "bg-yellow-900/30" : "bg-yellow-100"
                }`}>
                  <FaDollarSign className={`text-2xl ${
                    isDarkMode ? "text-yellow-400" : "text-yellow-600"
                  }`} />
                </div>
              </div>
            </div>

            <div className={`rounded-2xl shadow-sm border-2 p-8 hover:shadow-lg transition-all duration-300 ${
              isDarkMode ? "bg-gray-800" : "bg-white"
            }`} style={{
              borderColor: isDarkMode ? '#ef4444' : '#ef4444'
            }}>
              <div className="flex items-start justify-between mb-6">
                <div className="flex-1">
                  <p className={`text-sm font-semibold mb-3 uppercase tracking-wide ${
                    isDarkMode ? "text-gray-400" : "text-gray-600"
                  }`}>Em Manutenção</p>
                  <p className={`text-4xl font-bold mb-3 ${
                    isDarkMode ? "text-white" : "text-gray-900"
                  }`}>{maintenanceDepartments}</p>
                  <div className="flex items-center gap-2 text-sm text-red-600 font-medium">
                    <span>1 departamento</span>
                  </div>
                </div>
                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${
                  isDarkMode ? "bg-red-900/30" : "bg-red-100"
                }`}>
                  <FaTools className={`text-2xl ${
                    isDarkMode ? "text-red-400" : "text-red-600"
                  }`} />
                </div>
              </div>
            </div>
          </div>

          {/* Grid de Departamentos */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredDepartments.map((department) => (
              <div key={department.id} className={`rounded-2xl shadow-sm border p-8 hover:shadow-lg transition-all duration-300 ${
                isDarkMode ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"
              }`}>
                <div className="flex items-start justify-between mb-6">
                  <div className="flex items-center gap-4">
                    <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${
                      isDarkMode ? "bg-blue-900/30" : "bg-blue-100"
                    }`}>
                      <div className={`text-2xl ${
                        isDarkMode ? "text-blue-400" : "text-blue-600"
                      }`}>
                        {(() => { const Icon = getDepartmentIcon(department.name); return <Icon />; })()}
                      </div>
                    </div>
                    <div>
                      <h3 className={`text-xl font-bold mb-2 ${
                        isDarkMode ? "text-white" : "text-gray-900"
                      }`}>{department.name}</h3>
                      <p className={`text-sm ${
                        isDarkMode ? "text-gray-400" : "text-gray-600"
                      }`}>{department.location}</p>
                    </div>
                  </div>
                  <Chip 
                    label={department.status === 'active' ? 'Ativo' : department.status === 'maintenance' ? 'Manutenção' : 'Inativo'}
                    color={department.status === 'active' ? 'success' : department.status === 'maintenance' ? 'warning' : 'error' as any}
                    size="small"
                  />
                </div>

                <p className={`text-sm mb-6 line-clamp-2 ${
                  isDarkMode ? "text-gray-300" : "text-gray-700"
                }`}>
                  {department.description}
                </p>

                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className={`text-center p-4 rounded-2xl ${
                    isDarkMode ? "bg-gray-700/50" : "bg-gray-50"
                  }`}>
                    <p className={`text-2xl font-bold mb-1 ${
                      isDarkMode ? "text-white" : "text-gray-900"
                    }`}>{department.employees}</p>
                    <p className={`text-xs ${
                      isDarkMode ? "text-gray-400" : "text-gray-600"
                    }`}>Funcionários</p>
                  </div>
                  <div className={`text-center p-4 rounded-2xl ${
                    isDarkMode ? "bg-gray-700/50" : "bg-gray-50"
                  }`}>
                    <p className={`text-2xl font-bold mb-1 ${
                      isDarkMode ? "text-white" : "text-gray-900"
                    }`}>{department.sectors.length}</p>
                    <p className={`text-xs ${
                      isDarkMode ? "text-gray-400" : "text-gray-600"
                    }`}>Setores</p>
                  </div>
                </div>

                <Button
                  variant="outlined"
                  startIcon={<FaEye />}
                  onClick={() => setSelectedDepartment(department)}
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
                  fullWidth
                >
                  Ver Detalhes
                </Button>
              </div>
            ))}
          </div>
        </div>
      </main>

      <Dialog
          open={!!selectedDepartment}
          onClose={() => setSelectedDepartment(null)}
          maxWidth="md"
          fullWidth
        >
          {selectedDepartment && (
            <>
              <DialogTitle className="bg-gradient-to-r from-[var(--primary)] to-[var(--primary-dark)] text-white">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                    <div className="text-white text-lg">
                      {(() => { const Icon = getDepartmentIcon(selectedDepartment.name); return <Icon />; })()}
                    </div>
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold">{selectedDepartment.name}</h2>
                    <p className="text-sm opacity-90">{selectedDepartment.location}</p>
                  </div>
                </div>
              </DialogTitle>

              <DialogContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <div className="space-y-4">
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <FaUserTie className="text-[var(--primary)]" />
                        <span className="text-sm font-medium text-[var(--text)]">Gerente</span>
                      </div>
                      <p className="text-sm text-[var(--muted)]">João Silva</p>
                    </div>

                    <div className="p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <FaMapMarkerAlt className="text-[var(--primary)]" />
                        <span className="text-sm font-medium text-[var(--text)]">Localização</span>
                      </div>
                      <p className="text-sm text-[var(--muted)]">{selectedDepartment.location}</p>
                    </div>

                    <div className="p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <FaUsers className="text-[var(--primary)]" />
                        <span className="text-sm font-medium text-[var(--text)]">Funcionários</span>
                      </div>
                      <p className="text-sm text-[var(--muted)]">{selectedDepartment.employees} colaboradores</p>
                    </div>

                    <div className="p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <FaDollarSign className="text-[var(--primary)]" />
                        <span className="text-sm font-medium text-[var(--text)]">Orçamento</span>
                      </div>
                      <p className="text-sm text-[var(--muted)]">R$ {selectedDepartment.budget.toLocaleString()}</p>
                    </div>

                    <div className="p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <FaCalendarAlt className="text-[var(--primary)]" />
                        <span className="text-sm font-medium text-[var(--text)]">Criado em</span>
                      </div>
                      <p className="text-sm text-[var(--muted)]">{new Date(selectedDepartment.createdAt).toLocaleDateString('pt-BR')}</p>
                    </div>
                  </div>

                  <div>
                    <div className="p-4 bg-[var(--accent)] rounded-lg mb-4">
                      <h4 className="font-semibold text-[var(--text)] mb-2">Descrição</h4>
                      <p className="text-sm text-[var(--text)]">{selectedDepartment.description}</p>
                    </div>

                    <div className="mb-4">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-semibold text-[var(--primary)]">Setores</h4>
                        <Button
                          variant="outlined"
                          startIcon={<FaPlus />}
                          size="small"
                          onClick={() => setShowSectorModal(true)}
                          sx={{
                            color: 'var(--primary)',
                            borderColor: 'var(--primary)',
                            '&:hover': {
                              backgroundColor: 'var(--primary)',
                              color: 'white',
                              borderColor: 'var(--primary)',
                            },
                          }}
                        >
                          Novo Setor
                        </Button>
                      </div>
                      <div className="space-y-3">
                        {selectedDepartment.sectors.map((sector) => (
                          <div key={sector.id} className="p-4 bg-white rounded-lg border border-gray-100 hover:shadow-md transition-all duration-200">
                            <div className="flex items-center justify-between mb-3">
                              <h5 className="font-medium text-[var(--text)]">{sector.name}</h5>
                              <Chip label="Ativo" color="success" size="small" />
                            </div>
                            <div className="grid grid-cols-3 gap-3">
                              <div className="text-center">
                                <div className="flex items-center justify-center gap-1 mb-1">
                                  <FaUserCog className="text-[var(--primary)] text-xs" />
                                  <span className="text-xs text-[var(--muted)]">Funcionários</span>
                                </div>
                                <p className="text-sm font-semibold text-[var(--text)]">{sector.employees}</p>
                              </div>
                              <div className="text-center">
                                <div className="flex items-center justify-center gap-1 mb-1">
                                  <FaChartLine className="text-[var(--primary)] text-xs" />
                                  <span className="text-xs text-[var(--muted)]">Eficiência</span>
                                </div>
                                <p className="text-sm font-semibold text-[var(--text)]">{sector.efficiency}%</p>
                              </div>
                              <div className="text-center">
                                <div className="flex items-center justify-center gap-1 mb-1">
                                  <FaIndustry className="text-[var(--primary)] text-xs" />
                                  <span className="text-xs text-[var(--muted)]">Produção</span>
                                </div>
                                <p className="text-sm font-semibold text-[var(--text)]">{sector.production}</p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </DialogContent>

              <DialogActions className="p-6">
                <div className="flex gap-2 w-full justify-end">
                  <Button
                    variant="contained"
                    startIcon={<FaEdit />}
                    size="small"
                    onClick={() => {
                      handleOpenEdit(selectedDepartment);
                      setSelectedDepartment(null);
                    }}
                    sx={{
                      backgroundColor: 'var(--primary)',
                      color: 'white',
                      '&:hover': {
                        backgroundColor: 'var(--primary-dark)',
                      },
                    }}
                  >
                    Editar
                  </Button>
                  <Button
                    variant="contained"
                    startIcon={<FaTrash />}
                    size="small"
                    onClick={handleDeleteDepartment}
                    sx={{
                      backgroundColor: '#dc2626',
                      color: 'white',
                      '&:hover': {
                        backgroundColor: '#b91c1c',
                      },
                    }}
                  >
                    Excluir
                  </Button>
                </div>
              </DialogActions>
            </>
          )}
        </Dialog>

        <CUDModal
          open={showFormModal}
          onClose={() => setShowFormModal(false)}
          mode={formMode}
          title={formMode === 'create' ? 'Novo Departamento' : 'Editar Departamento'}
          fields={departmentFields}
          initialData={selectedDepartmentForEdit || {}}
          onSubmit={handleSubmitDepartment}
          entityType="department"
        />

        <CUDModal
          open={showSectorModal}
          onClose={() => setShowSectorModal(false)}
          mode="create"
          title="Novo Setor"
          fields={sectorFields}
          initialData={{}}
          onSubmit={handleSubmitSector}
          entityType="department"
        />
    </div>
  );
};

export default Departamentos;
