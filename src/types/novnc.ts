export type NovncUrlService = {
  id: string;
  type: 'novnc';
  name: string;
  url: string;
  description?: string;
  tags?: string[];
  createdAt: string;
  updatedAt: string;
};

export type VncDirectService = {
  id: string;
  type: 'vnc';
  name: string;
  host: string;
  port: number;
  password?: string;
  description?: string;
  tags?: string[];
  createdAt: string;
  updatedAt: string;
};

export type NovncService = NovncUrlService | VncDirectService;

export type NovncServiceInput =
  | {
      type: 'novnc';
      name: string;
      url: string;
      description?: string;
      tags?: string[];
    }
  | {
      type: 'vnc';
      name: string;
      host: string;
      port: number;
      password?: string;
      description?: string;
      tags?: string[];
    };
