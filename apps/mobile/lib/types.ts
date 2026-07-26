export type RouteOrderDto = {
  id: string;
  sequence: number;
  stopStatus: "pendiente" | "entregado" | "no_entregado";
  order: {
    id: string;
    code: string;
    total: string;
    paymentType: "adelantado" | "contra_entrega" | "credito";
    client: {
      id: string;
      name: string;
      address: string | null;
      phone: string | null;
      lat: string | null;
      lng: string | null;
    };
    items: {
      id: string;
      quantity: number;
      returnableQty: number;
      product: { id: string; name: string; unit: string; returnable: boolean };
    }[];
  };
};

export type RouteDto = {
  id: string;
  date: string;
  zone: string | null;
  status: "planificada" | "en_curso" | "finalizada";
  driver?: { id: string; name: string };
  routeOrders: RouteOrderDto[];
};
