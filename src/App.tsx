import { useState } from 'react';
import { AppShell } from './components/AppShell';
import { NovncViewer } from './components/NovncViewer';
import { ServiceFormDialog } from './components/ServiceFormDialog';
import { ServiceManagementDialog } from './components/ServiceManagementDialog';
import { ServiceSidebar } from './components/ServiceSidebar';
import { useNovncServices } from './hooks/useNovncServices';
import type { NovncService, NovncServiceInput } from './types/novnc';

export default function App() {
  const {
    services,
    selectedService,
    selectedServiceId,
    setSelectedServiceId,
    addService,
    updateService,
    deleteService,
  } = useNovncServices();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [managementOpen, setManagementOpen] = useState(false);
  const [editingService, setEditingService] = useState<NovncService | null>(null);

  const openAddDialog = () => {
    setEditingService(null);
    setDialogOpen(true);
  };

  const openEditDialog = (service: NovncService) => {
    setEditingService(service);
    setDialogOpen(true);
  };

  const handleSubmit = (input: NovncServiceInput) => {
    if (editingService) {
      updateService(editingService.id, input);
    } else {
      addService(input);
    }
    setDialogOpen(false);
    setEditingService(null);
  };

  const handleDelete = (service: NovncService) => {
    const confirmed = window.confirm(`Delete “${service.name}”?`);
    if (confirmed) deleteService(service.id);
  };

  return (
    <>
      <AppShell
        sidebar={
          <ServiceSidebar
            services={services}
            selectedServiceId={selectedServiceId}
            onAdd={openAddDialog}
            onSelect={setSelectedServiceId}
            onManage={() => setManagementOpen(true)}
          />
        }
        viewer={<NovncViewer service={selectedService} />}
      />
      <ServiceManagementDialog
        open={managementOpen}
        services={services}
        onClose={() => setManagementOpen(false)}
        onAdd={() => {
          setManagementOpen(false);
          openAddDialog();
        }}
        onEdit={(service) => {
          setManagementOpen(false);
          openEditDialog(service);
        }}
        onDelete={handleDelete}
      />
      <ServiceFormDialog
        open={dialogOpen}
        editingService={editingService}
        services={services}
        onClose={() => setDialogOpen(false)}
        onSubmit={handleSubmit}
      />
    </>
  );
}
