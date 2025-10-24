export type AppStackParamList = {
  tabs: undefined;
  service: { id: string };
  newService: undefined;
  createService: { clientId: number; client_name: string };
  editService: { serviceId: number };
  newClient: undefined;
  editClient: { id: number };
};
