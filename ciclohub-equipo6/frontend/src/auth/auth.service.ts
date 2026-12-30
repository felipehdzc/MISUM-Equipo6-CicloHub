import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  BadRequestException,
  ServiceUnavailableException,
} from '@nestjs/common';

import axios from 'axios';
import bcrypt from 'bcryptjs';

export interface Transportista {
  id: string;
  fullName: string;
  email: string;
  password: string;
}

@Injectable()
export class AuthService {
  private readonly apiUrl = 'http://localhost:3001/transportistas';

  // REGISTRO DE TRANSPORTISTAS
  async register(fullName: string, email: string, password: string): Promise<Transportista> {
    const cleanName = fullName.trim();
    const cleanEmail = email.trim().toLowerCase();

    // Comprobar que los campos tienen valores válidos
    if (!cleanName || !cleanEmail || !password) {
      throw new BadRequestException('Todos los campos son obligatorios');
    }

    if (password.length < 8) {
      throw new BadRequestException('La contraseña debe tener al menos 8 caracteres');
    }

    try {
      // Comprobar si el correo ya está registrado
      const response = await axios.get<Transportista[]>(this.apiUrl, {
        params: { email: cleanEmail },
      });

      if (response.data.length > 0) {
        throw new ConflictException('Ya existe un transportista con ese correo electrónico');
      }

      // Proteger la contraseña mediante bcrypt
      const hashedPassword = await bcrypt.hash(password, 10);

      // Guardar el nuevo transportista
      const newTransportista = {
        fullName: cleanName,
        email: cleanEmail,
        password: hashedPassword,
      };

      const createResponse = await axios.post<Transportista>(this.apiUrl, newTransportista);

      return createResponse.data;
    } catch (error) {
      if (error instanceof ConflictException || error instanceof BadRequestException) {
        throw error;
      }

      throw new ServiceUnavailableException('No se ha podido conectar con el servicio de datos');
    }
  }

  // INICIO DE SESIÓN
  async login(email: string, password: string): Promise<Transportista> {
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !password) {
      throw new BadRequestException('El correo y la contraseña son obligatorios');
    }

    try {
      // Buscar el transportista por su correo
      const response = await axios.get<Transportista[]>(this.apiUrl, {
        params: { email: cleanEmail },
      });

      const transportista = response.data[0];

      if (!transportista) {
        throw new UnauthorizedException('Correo electrónico o contraseña incorrectos');
      }

      // Comparar la contraseña introducida con el hash guardado
      const passwordCorrect = await bcrypt.compare(password, transportista.password);

      if (!passwordCorrect) {
        throw new UnauthorizedException('Correo electrónico o contraseña incorrectos');
      }

      return transportista;
    } catch (error) {
      if (error instanceof UnauthorizedException || error instanceof BadRequestException) {
        throw error;
      }

      throw new ServiceUnavailableException('No se ha podido conectar con el servicio de datos');
    }
  }
}
