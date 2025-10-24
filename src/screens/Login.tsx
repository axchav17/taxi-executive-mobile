/* eslint-disable react-native/no-inline-styles */
import Text from '@/components/Text';
import {
  ArrowRight,
  Lock,
  Mail,
  CheckCircle,
  XCircle,
  Eye,
  EyeOff,
} from 'lucide-react-native';
import React, { useState } from 'react';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableHighlight,
  TouchableOpacity,
  View,
} from 'react-native';
import BouncyCheckbox from 'react-native-bouncy-checkbox/build/dist/BouncyCheckbox';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Formik } from 'formik';
import * as Yup from 'yup';
import AsyncStorage from '@react-native-async-storage/async-storage';
import auth from '@react-native-firebase/auth';
import ForgotPasswordModal from '@/components/ForgotPasswordModal';

const validationSchema = Yup.object().shape({
  email: Yup.string()
    .email('Correo inválido')
    .required('El correo es obligatorio'),
  password: Yup.string()
    .min(6, 'La contraseña debe tener al menos 6 caracteres')
    .required('La contraseña es obligatoria'),
});

function LoginScreen() {
  const [isPressed, setIsPressed] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [forgotModalVisible, setForgotModalVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  return (
    <SafeAreaView style={{ flex: 1 }} edges={['top', 'left', 'right']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
        >
          <Image
            source={require('@/assets/logo.png')}
            style={styles.logo}
            resizeMode="contain"
          />
          <View style={styles.titleContainer}>
            <Text style={styles.title} weight="bold">
              Inicio de sesión
            </Text>
            <Text style={styles.subtitle}>
              Ingrese su información a continuación para iniciar sesión en su
              cuenta
            </Text>
          </View>

          <Formik
            initialValues={{ email: '', password: '', remember: false }}
            validationSchema={validationSchema}
            onSubmit={async values => {
              try {
                setIsLoading(true);
                await auth().signInWithEmailAndPassword(
                  values.email,
                  values.password,
                );

                await AsyncStorage.setItem(
                  'rememberUser',
                  values.remember ? 'true' : 'false',
                );
              } catch (error: any) {
                Alert.alert('Error', error.message);
              } finally {
                setIsLoading(false);
              }
            }}
          >
            {({
              handleChange,
              handleBlur,
              handleSubmit,
              values,
              errors,
              touched,
              setFieldValue,
            }) => (
              <>
                <View style={styles.inputsContainer}>
                  <View style={styles.inputContainer}>
                    <Text style={styles.inputLabel}>Correo electrónico</Text>
                    <View
                      style={[
                        styles.inputWrapper,
                        touched.email && errors.email
                          ? { borderColor: 'red' }
                          : {},
                      ]}
                    >
                      <View style={styles.iconContainer}>
                        <Mail size={24} color="#EA243C" />
                        <View style={styles.verticalLine} />
                      </View>
                      <TextInput
                        placeholder="Ingresa tu correo"
                        style={styles.input}
                        value={values.email}
                        onChangeText={handleChange('email')}
                        onBlur={handleBlur('email')}
                        keyboardType="email-address"
                        autoCapitalize="none"
                      />
                      {values.email.length > 0 &&
                        (!errors.email ? (
                          <CheckCircle
                            size={22}
                            color="green"
                            style={{ marginRight: 12 }}
                          />
                        ) : (
                          <XCircle
                            size={22}
                            color="red"
                            style={{ marginRight: 12 }}
                          />
                        ))}
                    </View>

                    {touched.email && errors.email && (
                      <Text style={{ color: 'red', fontSize: 14 }}>
                        {errors.email}
                      </Text>
                    )}
                  </View>

                  <View style={styles.inputContainer}>
                    <Text style={styles.inputLabel}>Contraseña</Text>
                    <View
                      style={[
                        styles.inputWrapper,
                        touched.password && errors.password
                          ? { borderColor: 'red' }
                          : {},
                      ]}
                    >
                      <View style={styles.iconContainer}>
                        <Lock size={24} color="#EA243C" />
                        <View style={styles.verticalLine} />
                      </View>
                      <TextInput
                        placeholder="Ingresa tu contraseña"
                        secureTextEntry={!isPasswordVisible}
                        style={styles.input}
                        value={values.password}
                        onChangeText={handleChange('password')}
                        onBlur={handleBlur('password')}
                      />
                      <TouchableOpacity
                        onPress={() => setIsPasswordVisible(!isPasswordVisible)}
                        style={{ paddingHorizontal: 16 }}
                      >
                        {isPasswordVisible ? (
                          <EyeOff size={24} color="#A7A7A7" strokeWidth={1} />
                        ) : (
                          <Eye size={24} color="#A7A7A7" strokeWidth={1} />
                        )}
                      </TouchableOpacity>
                    </View>

                    {touched.password && errors.password && (
                      <Text style={{ color: 'red', fontSize: 14 }}>
                        {errors.password}
                      </Text>
                    )}
                  </View>

                  {/* CHECKBOX */}
                  <View style={styles.checkboxContainer}>
                    <BouncyCheckbox
                      size={24}
                      fillColor="#EA243C"
                      unFillColor="transparent"
                      iconStyle={{ borderColor: '#EAEAEA' }}
                      innerIconStyle={{
                        borderWidth: 1,
                        borderColor: '#827e7eff',
                      }}
                      textStyle={{ fontFamily: 'Poppins-Regular' }}
                      isChecked={values.remember}
                      onPress={(isChecked: boolean) =>
                        setFieldValue('remember', isChecked)
                      }
                    />
                    <Text style={styles.inputLabel}>Recordarme</Text>
                  </View>
                </View>

                {/* BUTTON */}
                <TouchableOpacity
                  style={styles.buttonTouchable}
                  onPress={() => handleSubmit()}
                >
                  <View style={styles.button}>
                    <Text style={styles.buttonText}>Iniciar sesión</Text>
                    <ArrowRight size={32} color="white" />
                  </View>
                </TouchableOpacity>
              </>
            )}
          </Formik>

          <TouchableHighlight
            underlayColor="transparent"
            onShowUnderlay={() => setIsPressed(true)}
            onHideUnderlay={() => setIsPressed(false)}
            onPress={() => setForgotModalVisible(true)}
          >
            <Text
              style={[
                styles.forgotPasswordText,
                { color: isPressed ? '#EA243C' : 'black' },
              ]}
            >
              ¿Olvidaste tu contraseña?
            </Text>
          </TouchableHighlight>

          <ForgotPasswordModal
            visible={forgotModalVisible}
            onClose={() => setForgotModalVisible(false)}
          />
        </ScrollView>
      </KeyboardAvoidingView>

      {isLoading && (
        <View
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.3)',
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <View
            style={{
              width: 100,
              height: 100,
              backgroundColor: 'white',
              borderRadius: 12,
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <Text>Cargando...</Text>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'column',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 48,
    paddingHorizontal: 16,
  },
  logo: {
    width: 209,
    height: 77.5,
  },
  titleContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  title: {
    fontSize: 24,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    maxWidth: 320,
  },
  inputsContainer: {
    display: 'flex',
    width: '100%',
    flexDirection: 'column',
    gap: 24,
  },
  inputContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
    width: '100%',
  },
  inputLabel: {
    fontSize: 16,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderColor: '#EAEAEA',
    borderWidth: 1,
    backgroundColor: 'white',
    height: 70,
  },
  iconContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    paddingHorizontal: 12,
  },
  verticalLine: {
    width: 1,
    height: '60%',
    backgroundColor: '#EAEAEA',
    marginLeft: 18,
  },
  input: {
    flex: 1,
    fontSize: 18,
    paddingHorizontal: 4,
    fontFamily: 'Poppins-Medium',
  },
  checkboxContainer: {
    flexDirection: 'row',
    width: '100%',
  },
  buttonTouchable: {
    width: '100%',
  },
  button: {
    backgroundColor: '#EA243C',
    width: '100%',
    borderRadius: 40,
    height: 80,
    display: 'flex',
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: 'white',
    fontSize: 21,
    marginTop: 3,
  },
  forgotPasswordText: {
    fontSize: 16,
  },
});

export default LoginScreen;
