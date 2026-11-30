import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import CatalogoScreen from './src/screens/CatalogoScreen';
import DetalhesScreen from './src/screens/DetalhesScreen';
import FormularioScreen from './src/screens/FormularioScreen';
import { COLORS } from './src/styles/theme';

const Stack = createNativeStackNavigator();

export default function App() {
    return (
        <NavigationContainer>
            <StatusBar style="light" />
            <Stack.Navigator
                initialRouteName="Catalogo"
                screenOptions={{
                    headerStyle: { backgroundColor: COLORS.dark },
                    headerTintColor: COLORS.white,
                    headerTitleStyle: { fontWeight: '700' },
                    contentStyle: { backgroundColor: COLORS.background },
                }}
            >
                <Stack.Screen
                    name="Catalogo"
                    component={CatalogoScreen}
                    options={{ title: '🚜 Macro-Lego®' }}
                />
                <Stack.Screen
                    name="Detalhes"
                    component={DetalhesScreen}
                    options={{ title: 'Detalhes da Máquina' }}
                />
                <Stack.Screen
                    name="Formulario"
                    component={FormularioScreen}
                    options={{ title: 'Cadastro de Máquina' }}
                />
            </Stack.Navigator>
        </NavigationContainer>
    );
}
