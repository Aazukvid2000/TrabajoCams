// domain/entities/Reporte.ts

export class Reporte {

    constructor(
      public idReporte: number | null,
      public tipoReporte: string,
      public fechaGeneracion: Date,
      public formatoExportacion: string,
      public estado: string,
    ) {}
  }