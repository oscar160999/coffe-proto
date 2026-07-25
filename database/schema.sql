-- ============================================
-- COFFEE PARADISE - Supabase Database Schema
-- ============================================
-- Ejecuta este script en el SQL Editor de Supabase
-- Dashboard > SQL Editor > New Query > Paste > Run

-- ============================================
-- 1. TABLA: profiles (perfiles de usuario)
-- ============================================
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nombre TEXT NOT NULL DEFAULT '',
  apellido TEXT NOT NULL DEFAULT '',
  telefono TEXT DEFAULT '',
  imagen_url TEXT DEFAULT '',
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Trigger: crear perfil automáticamente al registrarse
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, nombre, apellido)
  VALUES (NEW.id, '', '');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ============================================
-- 2. TABLA: menu_items (menú de productos)
-- ============================================
CREATE TABLE menu_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre TEXT NOT NULL,
  descripcion TEXT DEFAULT '',
  precio DECIMAL(10,2) NOT NULL,
  insignia BOOLEAN DEFAULT false,
  imagen_url TEXT DEFAULT '',
  activo BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Datos iniciales del menú
INSERT INTO menu_items (nombre, descripcion, precio, insignia, imagen_url) VALUES
('Casa Latte de Banana', 'Nuestra bebida estrella. Espresso de alta calidad, leche texturizada y notas naturales de banana, coronado con foam blanco impecable.', 68, true, 'https://images.unsplash.com/photo-1572442388796-11668a67e53d?w=400&h=400&fit=crop'),
('Café (Clásico) Espresso', 'Un shot intenso y equilibrado para una carga rápida de energía.', 38, false, 'https://images.unsplash.com/photo-1510707577719-ae7c14805e3a?w=400&h=400&fit=crop'),
('Americano', 'Café negro puro, ideal para quienes buscan simplicidad y rapidez.', 48, false, 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=400&h=400&fit=crop'),
('Capuchino', 'Espresso con una proporción perfecta de leche vaporizada y espuma densa.', 62, false, 'https://images.unsplash.com/photo-1541167760496-1628856ab772?w=400&h=400&fit=crop'),
('Café Frío (Iced Coffee)', 'Versión refrescante de nuestros clásicos, servida en vaso transparente para una experiencia visual limpia.', 58, false, 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400&h=400&fit=crop'),
('Bebida del Día', 'Una rotación sencilla para mantener un flujo de preparación ágil y rápido.', 52, false, 'https://images.unsplash.com/photo-1497636577773-f1231844b336?w=400&h=400&fit=crop');

-- ============================================
-- 3. TABLA: orders (pedidos)
-- ============================================
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  items JSONB NOT NULL DEFAULT '[]',
  hora_recogida TEXT DEFAULT '',
  total DECIMAL(10,2) DEFAULT 0,
  estado TEXT NOT NULL DEFAULT 'Reservada' CHECK (estado IN ('Reservada', 'Lista', 'Entregada', 'Cancelada')),
  fecha TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================
-- 4. TABLA: sala_reservations (reservaciones de sala)
-- ============================================
CREATE TABLE sala_reservations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  fecha TEXT DEFAULT '',
  fecha_completa TEXT DEFAULT '',
  fecha_corta TEXT DEFAULT '',
  hora_inicio TEXT DEFAULT '',
  duracion INTEGER DEFAULT 1,
  total DECIMAL(10,2) DEFAULT 0,
  estado TEXT NOT NULL DEFAULT 'Reservada' CHECK (estado IN ('Reservada', 'Confirmada', 'Cancelada')),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================
-- 5. TABLA: legal_acceptance (aceptación legal)
-- ============================================
CREATE TABLE legal_acceptance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE UNIQUE,
  terminos_aceptados BOOLEAN DEFAULT false,
  fecha_aceptacion TIMESTAMPTZ DEFAULT now()
);

-- ============================================
-- 6. TABLA: app_config (configuración general)
-- ============================================
CREATE TABLE app_config (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Configuración inicial
INSERT INTO app_config (key, value) VALUES
('precio_sala_por_hora', '150'),
('direccion_sucursal', 'Blvd. Insurgentes 18190, Río Tijuana 3a. Etapa, Río Tijuana 3ra Etapa, 22226 Tijuana, B.C.'),
('horario_sucursal', 'Lun-Dom: 8:00 AM - 10:00 PM'),
('terminos_texto', 'TÉRMINOS Y CONDICIONES DE USO - Última actualización: Julio 2026...'),
('privacidad_texto', 'AVISO DE PRIVACIDAD - Última actualización: Julio 2026...');

-- ============================================
-- 7. ROW LEVEL SECURITY (RLS)
-- ============================================

-- Habilitar RLS en todas las tablas
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE sala_reservations ENABLE ROW LEVEL SECURITY;
ALTER TABLE legal_acceptance ENABLE ROW LEVEL SECURITY;
ALTER TABLE app_config ENABLE ROW LEVEL SECURITY;

-- POLICIES: profiles
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Admin can view all profiles"
  ON profiles FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Admin can update all profiles"
  ON profiles FOR UPDATE
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Admin can delete profiles"
  ON profiles FOR DELETE
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- POLICIES: menu_items (público para lectura)
CREATE POLICY "Anyone can view active menu"
  ON menu_items FOR SELECT
  USING (activo = true);

CREATE POLICY "Admin can manage menu"
  ON menu_items FOR ALL
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- POLICIES: orders
CREATE POLICY "Users can view own orders"
  ON orders FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own orders"
  ON orders FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own orders"
  ON orders FOR DELETE
  USING (auth.uid() = user_id);

CREATE POLICY "Admin can view all orders"
  ON orders FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Admin can update all orders"
  ON orders FOR UPDATE
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Admin can delete all orders"
  ON orders FOR DELETE
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- POLICIES: sala_reservations
CREATE POLICY "Users can view own reservations"
  ON sala_reservations FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own reservations"
  ON sala_reservations FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own reservations"
  ON sala_reservations FOR DELETE
  USING (auth.uid() = user_id);

CREATE POLICY "Admin can view all reservations"
  ON sala_reservations FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Admin can update all reservations"
  ON sala_reservations FOR UPDATE
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- POLICIES: legal_acceptance
CREATE POLICY "Users can view own acceptance"
  ON legal_acceptance FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own acceptance"
  ON legal_acceptance FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own acceptance"
  ON legal_acceptance FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Admin can view all acceptances"
  ON legal_acceptance FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- POLICIES: app_config (lectura pública, solo admin escribe)
CREATE POLICY "Anyone can read config"
  ON app_config FOR SELECT
  USING (true);

CREATE POLICY "Admin can manage config"
  ON app_config FOR ALL
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- ============================================
-- 8. FUNCIÓN: actualizar timestamp
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_menu_items_updated_at
  BEFORE UPDATE ON menu_items
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================
-- LISTO! Ahora crea tu cuenta de admin en la app
-- y ejecuta: UPDATE profiles SET role = 'admin' WHERE id = 'TU_UUID';
-- ============================================
