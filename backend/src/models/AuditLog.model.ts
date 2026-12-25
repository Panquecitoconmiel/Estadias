import { DataTypes, Model, type InferAttributes, type InferCreationAttributes, type CreationOptional } from 'sequelize';
import { sequelize } from '../config/database';

export class AuditLog extends Model<InferAttributes<AuditLog>, InferCreationAttributes<AuditLog>> {
  declare id: CreationOptional<number>;
  declare id_usuario: number | null;
  declare accion: string;
  declare entidad: string;
  declare id_entidad: number | null;
  declare datos_anteriores: object | null;
  declare datos_nuevos: object | null;
  declare created_at: CreationOptional<Date>;
}

AuditLog.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    id_usuario: { type: DataTypes.INTEGER },
    accion: { type: DataTypes.STRING(50), allowNull: false },
    entidad: { type: DataTypes.STRING(50), allowNull: false },
    id_entidad: { type: DataTypes.INTEGER },
    datos_anteriores: { type: DataTypes.JSON },
    datos_nuevos: { type: DataTypes.JSON },
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  },
  { sequelize, tableName: 'audit_logs', timestamps: false },
);
