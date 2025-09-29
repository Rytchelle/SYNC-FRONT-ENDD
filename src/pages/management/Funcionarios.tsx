import React, { useState, useEffect } from "react";
import { employeesData, machinesData } from '../../shared/sharedData';
import type { Employee } from '../../shared/sharedData';
import { Header, Sidebar } from "../../components/layout";
import { Card, CardContent, Button, Avatar, Dialog, DialogTitle, DialogContent, DialogActions, TextField, FormControl, InputLabel, Select, MenuItem, Chip } from '@mui/material';
import { FaUsers, FaPlus, FaEdit, FaEye, FaUserTie, FaBuilding, FaChartLine, FaTrash, FaClock, FaSearch } from 'react-icons/fa';
import CUDModal from '../../components/forms/CUDModal';
import type { FormFieldConfig } from '../../components/forms/CUDModal';

const Funcionarios: React.FC = () => {
  console.log('Funcionarios component is rendering');
  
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
  const [searchTerm, setSearchTerm] = useState("");
  const [filterDepartment, setFilterDepartment] = useState("all");
  const [filterShift, setFilterShift] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [showEmployeeModal, setShowEmployeeModal] = useState(false);
  const [showFormModal, setShowFormModal] = useState(false);
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
  const [selectedEmployeeForEdit, setSelectedEmployeeForEdit] = useState<Employee | null>(null);

  const handleCardClick = (emp: Employee) => {
    setSelectedEmployee(emp);
    setShowEmployeeModal(true);
  };

  const handleOpenCreate = () => {
    setFormMode('create');
    setSelectedEmployeeForEdit(null);
    setShowFormModal(true);
  };

  const handleOpenEdit = (employee: Employee) => {
    setFormMode('edit');
    setSelectedEmployeeForEdit(employee);
    setShowFormModal(true);
  };

  const handleDeleteEmployee = () => {
    if (selectedEmployee) {
      console.log('Deletando funcionário:', selectedEmployee.name);
      setSelectedEmployee(null);
      setShowEmployeeModal(false);
    }
  };

  const handleSubmitEmployee = (data: Record<string, any>) => {
    console.log('Dados do funcionário:', data);
    if (formMode === 'create') {
      console.log('Criando novo funcionário');
    } else {
      console.log('Editando funcionário:', selectedEmployeeForEdit?.name);
    }
    setShowFormModal(false);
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

  const filteredEmployees = employeesData.filter((emp) => {
    const matchesSearch = emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          emp.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          emp.department.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDepartment = filterDepartment === "all" || emp.department === filterDepartment;
    const matchesShift = filterShift === "all" || emp.shift === filterShift;
    const matchesStatus = filterStatus === "all" || emp.status === filterStatus;
    
    return matchesSearch && matchesDepartment && matchesShift && matchesStatus;
  });

  const totalEmployees = employeesData.length;
  const activeEmployees = employeesData.filter(emp => emp.status === "Active").length;
  const averagePerformance = Math.round(employeesData.reduce((sum, emp) => sum + emp.performance, 0) / employeesData.length);
  const departments = [...new Set(employeesData.map(emp => emp.department))];
  const shifts = [...new Set(employeesData.map(emp => emp.shift))];
  const statuses = [...new Set(employeesData.map(emp => emp.status))];

  // Configuração dos campos do formulário
  const employeeFields: FormFieldConfig[] = [
    {
      name: 'name',
      label: 'Nome Completo',
      type: 'text',
      required: true,
      placeholder: 'Digite o nome completo'
    },
    {
      name: 'role',
      label: 'Cargo',
      type: 'text',
      required: true,
      placeholder: 'Digite o cargo'
    },
    {
      name: 'department',
      label: 'Departamento',
      type: 'select',
      required: true,
      options: departments.map(dept => ({ value: dept, label: dept }))
    },
    {
      name: 'shift',
      label: 'Turno',
      type: 'select',
      required: true,
      options: shifts.map(shift => ({ value: shift, label: shift }))
    },
    {
      name: 'machineIds',
      label: 'Máquinas Operadas',
      type: 'multiselect',
      required: false,
      options: machinesData.map(machine => ({ value: machine.id, label: machine.name }))
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Active': return 'success';
      case 'On Leave': return 'warning';
      case 'Medical Leave': return 'warning';
      case 'Absent': return 'error';
      case 'Next Shift': return 'info';
      default: return 'default';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'Active': return 'Ativo';
      case 'On Leave': return 'Em Licença';
      case 'Medical Leave': return 'Licença Médica';
      case 'Absent': return 'Ausente';
      case 'Next Shift': return 'Próximo Turno';
      default: return status;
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
                }`}>Funcionários</h1>
                <p className={`text-base ${
                  isDarkMode ? "text-gray-400" : "text-gray-600"
                }`}>Gestão e acompanhamento da equipe de produção</p>
              </div>
            </div>
          </div>

          {/* Filtros */}
          <div className={`rounded-2xl shadow-sm border p-8 mb-8 hover:shadow-lg transition-all duration-300 ${
            isDarkMode ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"
          }`}>
            <h3 className={`text-xl font-bold mb-6 ${
              isDarkMode ? "text-white" : "text-gray-900"
            }`}>Filtros e Busca</h3>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              <TextField
                placeholder="Buscar funcionários..."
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
                <InputLabel sx={{ color: isDarkMode ? 'rgba(255, 255, 255, 0.7)' : 'inherit' }}>Departamento</InputLabel>
                <Select
                  value={filterDepartment}
                  onChange={(e) => setFilterDepartment(e.target.value)}
                  label="Departamento"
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
                  {departments.map(dept => (
                    <MenuItem key={dept} value={dept}>{dept}</MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl size="small" fullWidth>
                <InputLabel sx={{ color: isDarkMode ? 'rgba(255, 255, 255, 0.7)' : 'inherit' }}>Turno</InputLabel>
                <Select
                  value={filterShift}
                  onChange={(e) => setFilterShift(e.target.value)}
                  label="Turno"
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
                  {shifts.map(shift => (
                    <MenuItem key={shift} value={shift}>{shift}</MenuItem>
                  ))}
                </Select>
              </FormControl>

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
                  {statuses.map(status => (
                    <MenuItem key={status} value={status}>{getStatusText(status)}</MenuItem>
                  ))}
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
                Novo Funcionário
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
                  }`}>Total de Funcionários</p>
                  <p className={`text-4xl font-bold mb-3 ${
                    isDarkMode ? "text-white" : "text-gray-900"
                  }`}>{totalEmployees}</p>
                  <div className="flex items-center gap-2 text-sm text-green-600 font-medium">
                    <span>+3 este mês</span>
                  </div>
                </div>
                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${
                  isDarkMode ? "bg-blue-900/30" : "bg-blue-100"
                }`}>
                  <FaUsers className={`text-2xl ${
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
                  }`}>Funcionários Ativos</p>
                  <p className={`text-4xl font-bold mb-3 ${
                    isDarkMode ? "text-white" : "text-gray-900"
                  }`}>{activeEmployees}</p>
                  <div className="flex items-center gap-2 text-sm text-green-600 font-medium">
                    <span>{Math.round((activeEmployees/totalEmployees)*100)}% da equipe</span>
                  </div>
                </div>
                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${
                  isDarkMode ? "bg-green-900/30" : "bg-green-100"
                }`}>
                  <FaUserTie className={`text-2xl ${
                    isDarkMode ? "text-green-400" : "text-green-600"
                  }`} />
                </div>
              </div>
            </div>

            <div className={`rounded-2xl shadow-sm border-2 p-8 hover:shadow-lg transition-all duration-300 ${
              isDarkMode ? "bg-gray-800" : "bg-white"
            }`} style={{
              borderColor: isDarkMode ? '#eab308' : '#eab308'
            }}>
              <div className="flex items-start justify-between mb-6">
                <div className="flex-1">
                  <p className={`text-sm font-semibold mb-3 uppercase tracking-wide ${
                    isDarkMode ? "text-gray-400" : "text-gray-600"
                  }`}>Performance Média</p>
                  <p className={`text-4xl font-bold mb-3 ${
                    isDarkMode ? "text-white" : "text-gray-900"
                  }`}>{averagePerformance}%</p>
                  <div className="flex items-center gap-2 text-sm text-green-600 font-medium">
                    <span>+2.1% vs mês anterior</span>
                  </div>
                </div>
                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${
                  isDarkMode ? "bg-yellow-900/30" : "bg-yellow-100"
                }`}>
                  <FaChartLine className={`text-2xl ${
                    isDarkMode ? "text-yellow-400" : "text-yellow-600"
                  }`} />
                </div>
              </div>
            </div>

            <div className={`rounded-2xl shadow-sm border-2 p-8 hover:shadow-lg transition-all duration-300 ${
              isDarkMode ? "bg-gray-800" : "bg-white"
            }`} style={{
              borderColor: isDarkMode ? '#8b5cf6' : '#8b5cf6'
            }}>
              <div className="flex items-start justify-between mb-6">
                <div className="flex-1">
                  <p className={`text-sm font-semibold mb-3 uppercase tracking-wide ${
                    isDarkMode ? "text-gray-400" : "text-gray-600"
                  }`}>Departamentos</p>
                  <p className={`text-4xl font-bold mb-3 ${
                    isDarkMode ? "text-white" : "text-gray-900"
                  }`}>{departments.length}</p>
                  <div className="flex items-center gap-2 text-sm text-green-600 font-medium">
                    <span>Distribuídos</span>
                  </div>
                </div>
                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${
                  isDarkMode ? "bg-purple-900/30" : "bg-purple-100"
                }`}>
                  <FaBuilding className={`text-2xl ${
                    isDarkMode ? "text-purple-400" : "text-purple-600"
                  }`} />
                </div>
              </div>
            </div>
          </div>

          {/* Grid de Funcionários */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {filteredEmployees.map((employee) => (
              <div
                key={employee.id}
                className={`rounded-2xl shadow-sm border p-8 hover:shadow-lg transition-all duration-300 cursor-pointer ${
                  isDarkMode ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"
                }`}
                onClick={() => handleCardClick(employee)}
              >
                <div className="flex items-start justify-between mb-6">
                  <div className="flex items-center gap-4">
                    <Avatar 
                      src={employee.photo} 
                      alt={employee.name}
                      sx={{ width: 64, height: 64 }}
                    />
                    <div>
                      <h3 className={`text-xl font-bold mb-2 ${
                        isDarkMode ? "text-white" : "text-gray-900"
                      }`}>{employee.name}</h3>
                      <p className={`text-sm ${
                        isDarkMode ? "text-gray-400" : "text-gray-600"
                      }`}>{employee.role}</p>
                    </div>
                  </div>
                  <Chip 
                    label={getStatusText(employee.status)}
                    color={getStatusColor(employee.status) as any}
                    size="small"
                  />
                </div>

                <div className="space-y-4 mb-6">
                  <div className={`flex items-center gap-3 text-sm ${
                    isDarkMode ? "text-gray-300" : "text-gray-700"
                  }`}>
                    <FaBuilding className={`text-lg ${
                      isDarkMode ? "text-blue-400" : "text-blue-600"
                    }`} />
                    <span>{employee.department}</span>
                  </div>
                  <div className={`flex items-center gap-3 text-sm ${
                    isDarkMode ? "text-gray-300" : "text-gray-700"
                  }`}>
                    <FaClock className={`text-lg ${
                      isDarkMode ? "text-green-400" : "text-green-600"
                    }`} />
                    <span>{employee.shift}</span>
                  </div>
                  <div className={`flex items-center gap-3 text-sm ${
                    isDarkMode ? "text-gray-300" : "text-gray-700"
                  }`}>
                    <FaChartLine className={`text-lg ${
                      isDarkMode ? "text-yellow-400" : "text-yellow-600"
                    }`} />
                    <span>{employee.performance}% Performance</span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button
                    variant="outlined"
                    startIcon={<FaEye />}
                    size="small"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCardClick(employee);
                    }}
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
                  <Button
                    variant="outlined"
                    startIcon={<FaEdit />}
                    size="small"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOpenEdit(employee);
                    }}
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
                    Editar
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* Modal de Detalhes */}
      <Dialog
          open={showEmployeeModal}
          onClose={() => setShowEmployeeModal(false)}
          maxWidth="md"
          fullWidth
        >
          {selectedEmployee && (
            <>
              <DialogTitle className="bg-gradient-to-r from-[var(--primary)] to-[var(--primary-dark)] text-white">
                <div className="flex items-center gap-3">
                  <Avatar
                    src={selectedEmployee.photo}
                    className="w-10 h-10"
                  />
                  <div>
                    <h2 className="text-xl font-semibold">{selectedEmployee.name}</h2>
                    <p className="text-sm opacity-90">{selectedEmployee.role}</p>
                  </div>
                </div>
              </DialogTitle>

              <DialogContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <FaUserTie className="text-[var(--primary)]" />
                        <span className="text-sm font-medium text-[var(--text)]">Cargo</span>
                      </div>
                      <p className="text-sm text-[var(--muted)]">{selectedEmployee.role}</p>
                    </div>

                    <div className="p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <FaBuilding className="text-[var(--primary)]" />
                        <span className="text-sm font-medium text-[var(--text)]">Departamento</span>
                      </div>
                      <p className="text-sm text-[var(--muted)]">{selectedEmployee.department}</p>
                    </div>

                    <div className="p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <FaClock className="text-[var(--primary)]" />
                        <span className="text-sm font-medium text-[var(--text)]">Turno</span>
                      </div>
                      <p className="text-sm text-[var(--muted)]">{selectedEmployee.shift}</p>
                    </div>

                    <div className="p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <FaChartLine className="text-[var(--primary)]" />
                        <span className="text-sm font-medium text-[var(--text)]">Status</span>
                      </div>
                      <Chip 
                        label={getStatusText(selectedEmployee.status)}
                        color={getStatusColor(selectedEmployee.status) as any}
                        size="small"
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    {/* Máquinas associadas */}
                    <h4 className="text-lg font-semibold text-[var(--primary)]">Máquinas Operadas</h4>
                    <div className="flex flex-wrap gap-2">
                      {(() => {
                        const maquinas = machinesData.filter(maq => selectedEmployee.machineIds.includes(maq.id));
                        if (maquinas.length === 0) return <span className="text-sm text-[var(--muted)]">Nenhuma máquina associada.</span>;
                        return maquinas.map(maq => (
                          <Chip key={maq.id} label={maq.name} avatar={<Avatar src={maq.image} />} />
                        ));
                      })()}
                    </div>
                    <div className="flex items-center justify-center">
                      <div className="relative w-32 h-32">
                        <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 120 120">
                          <circle
                            cx="60"
                            cy="60"
                            r="54"
                            fill="none"
                            stroke="#e5e7eb"
                            strokeWidth="8"
                          />
                          <circle
                            cx="60"
                            cy="60"
                            r="54"
                            fill="none"
                            stroke="var(--primary)"
                            strokeWidth="8"
                            strokeDasharray={`${2 * Math.PI * 54}`}
                            strokeDashoffset={`${2 * Math.PI * 54 * (1 - selectedEmployee.performance / 100)}`}
                            strokeLinecap="round"
                          />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span className="text-2xl font-bold text-[var(--primary)]">
                            {selectedEmployee.performance}%
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-[var(--muted)]">Performance Geral</p>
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
                      handleOpenEdit(selectedEmployee);
                      setShowEmployeeModal(false);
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
                    onClick={handleDeleteEmployee}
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

        {/* Modal de Formulário */}
        <CUDModal
          open={showFormModal}
          onClose={() => setShowFormModal(false)}
          mode={formMode}
          title={formMode === 'create' ? 'Novo Funcionário' : 'Editar Funcionário'}
          fields={employeeFields}
          initialData={selectedEmployeeForEdit || {}}
          onSubmit={handleSubmitEmployee}
          entityType="employee"
        />
    </div>
  );
};

export default Funcionarios;