import React, { useCallback, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { buscarMaquinaPorId, deletarMaquina } from '../services/api';
import { COLORS } from '../styles/theme';
import {
    formatarCategoria,
    formatarMoeda,
    resolverImagemUrl,
} from '../utils/formatters';

export default function DetalhesScreen({ route, navigation }) {
    const { id, maquinaInicial } = route.params;
    const [maquina, setMaquina] = useState(maquinaInicial || null);
    const [carregando, setCarregando] = useState(!maquinaInicial);
    const [erro, setErro] = useState(null);

    const carregarDetalhes = useCallback(async () => {
        setErro(null);
        try {
            const dados = await buscarMaquinaPorId(id);
            setMaquina(dados);
        } catch (err) {
            setErro(err.message);
        } finally {
            setCarregando(false);
        }
    }, [id]);

    useFocusEffect(
        useCallback(() => {
            carregarDetalhes();
        }, [carregarDetalhes])
    );

    const confirmarExclusao = () => {
        const executar = async () => {
            try {
                await deletarMaquina(id);
                navigation.navigate('Catalogo', {
                    feedback: {
                        tipo: 'sucesso',
                        texto: `Máquina "${maquina?.modelo || id}" excluída com sucesso.`,
                    },
                });
            } catch (err) {
                setErro(err.message);
            }
        };

        if (Platform.OS === 'web') {
            if (window.confirm(`Deseja realmente excluir "${maquina?.modelo}"?`)) {
                executar();
            }
            return;
        }

        Alert.alert(
            'Confirmar exclusão',
            `Deseja realmente excluir "${maquina?.modelo}"?`,
            [
                { text: 'Cancelar', style: 'cancel' },
                { text: 'Excluir', style: 'destructive', onPress: executar },
            ]
        );
    };

    if (carregando) {
        return (
            <View style={styles.centered}>
                <ActivityIndicator size="large" color={COLORS.primary} />
                <Text style={styles.loadingText}>Carregando detalhes...</Text>
            </View>
        );
    }

    if (erro && !maquina) {
        return (
            <View style={styles.centered}>
                <View style={styles.erroBox}>
                    <Text style={styles.erroText}>{erro}</Text>
                </View>
                <TouchableOpacity style={styles.btnVoltar} onPress={() => navigation.goBack()}>
                    <Text style={styles.btnVoltarText}>Voltar ao Catálogo</Text>
                </TouchableOpacity>
            </View>
        );
    }

    if (!maquina) return null;

    const esgotado = maquina.esgotado ?? (maquina.estoque == null || maquina.estoque <= 0);
    const emPromocao = maquina.emPromocao ?? (maquina.promocao != null && maquina.promocao > 0);
    const imagemResolvida = resolverImagemUrl(maquina.imagemUrl);

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            {erro && (
                <View style={styles.erroBox}>
                    <Text style={styles.erroText}>{erro}</Text>
                </View>
            )}

            {imagemResolvida ? (
                <Image source={{ uri: imagemResolvida }} style={styles.image} resizeMode="cover" />
            ) : (
                <View style={styles.imagePlaceholder}>
                    <Text style={styles.placeholderIcon}>🚜</Text>
                    <Text style={styles.placeholderText}>{maquina.marca}</Text>
                </View>
            )}

            <View style={styles.card}>
                <View style={styles.badgesRow}>
                    <View style={styles.badgeCategoria}>
                        <Text style={styles.badgeCategoriaText}>{formatarCategoria(maquina.categoria)}</Text>
                    </View>
                    {emPromocao && (
                        <View style={styles.badgePromo}>
                            <Text style={styles.badgePromoText}>-{maquina.promocao}% OFF</Text>
                        </View>
                    )}
                    <Text style={styles.idText}>ID #{maquina.id}</Text>
                </View>

                <Text style={styles.title}>{maquina.modelo}</Text>
                <Text style={styles.subtitle}>
                    {maquina.marca} • Ano {maquina.ano}
                </Text>

                <View style={styles.priceBox}>
                    {emPromocao ? (
                        <>
                            <Text style={styles.precoAntigo}>{formatarMoeda(maquina.preco)}</Text>
                            <Text style={styles.precoPromocao}>
                                {formatarMoeda(maquina.precoComDesconto ?? maquina.preco)}
                            </Text>
                        </>
                    ) : (
                        <Text style={styles.precoNormal}>{formatarMoeda(maquina.preco)}</Text>
                    )}
                </View>

                <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Disponibilidade:</Text>
                    <Text style={[styles.infoValue, esgotado ? styles.textWarning : styles.textSuccess]}>
                        {esgotado ? 'Esgotado (0 un.)' : `${maquina.estoque} unidade(s) em estoque`}
                    </Text>
                </View>

                <View style={styles.divider} />

                <Text style={styles.sectionTitle}>Descrição Técnica</Text>
                <Text style={styles.description}>
                    {maquina.descricao && maquina.descricao.trim()
                        ? maquina.descricao
                        : 'Nenhuma descrição informada para esta máquina.'}
                </Text>
            </View>

            <View style={styles.actionsRow}>
                <TouchableOpacity
                    style={[styles.actionBtn, styles.btnEditar]}
                    onPress={() => navigation.navigate('Formulario', { maquina })}
                >
                    <Text style={styles.btnEditarText}>Editar Máquina</Text>
                </TouchableOpacity>

                <TouchableOpacity style={[styles.actionBtn, styles.btnExcluir]} onPress={confirmarExclusao}>
                    <Text style={styles.btnExcluirText}>Excluir</Text>
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    content: {
        padding: 16,
        paddingBottom: 32,
    },
    centered: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
        backgroundColor: COLORS.background,
    },
    loadingText: {
        marginTop: 10,
        color: COLORS.textMuted,
    },
    erroBox: {
        backgroundColor: COLORS.dangerLight,
        padding: 12,
        borderRadius: 8,
        marginBottom: 14,
        width: '100%',
    },
    erroText: {
        color: COLORS.danger,
        fontWeight: '600',
        textAlign: 'center',
    },
    btnVoltar: {
        backgroundColor: COLORS.primary,
        paddingHorizontal: 18,
        paddingVertical: 10,
        borderRadius: 8,
    },
    btnVoltarText: {
        color: COLORS.white,
        fontWeight: '700',
    },
    image: {
        width: '100%',
        height: 220,
        borderRadius: 12,
        marginBottom: 14,
    },
    imagePlaceholder: {
        height: 160,
        borderRadius: 12,
        backgroundColor: '#E9ECEF',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 14,
    },
    placeholderIcon: {
        fontSize: 48,
    },
    placeholderText: {
        marginTop: 6,
        fontSize: 15,
        fontWeight: '700',
        color: COLORS.textMuted,
    },
    card: {
        backgroundColor: COLORS.card,
        borderRadius: 12,
        padding: 16,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    badgesRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 10,
    },
    badgeCategoria: {
        backgroundColor: COLORS.secondary,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 6,
    },
    badgeCategoriaText: {
        color: COLORS.white,
        fontSize: 12,
        fontWeight: '700',
    },
    badgePromo: {
        backgroundColor: COLORS.danger,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 6,
    },
    badgePromoText: {
        color: COLORS.white,
        fontSize: 12,
        fontWeight: '700',
    },
    idText: {
        marginLeft: 'auto',
        fontSize: 13,
        fontWeight: '700',
        color: COLORS.textMuted,
    },
    title: {
        fontSize: 22,
        fontWeight: '800',
        color: COLORS.text,
    },
    subtitle: {
        fontSize: 15,
        color: COLORS.textMuted,
        marginTop: 4,
        marginBottom: 14,
    },
    priceBox: {
        backgroundColor: COLORS.background,
        padding: 12,
        borderRadius: 8,
        marginBottom: 12,
    },
    precoAntigo: {
        fontSize: 14,
        color: COLORS.textMuted,
        textDecorationLine: 'line-through',
    },
    precoPromocao: {
        fontSize: 24,
        fontWeight: '800',
        color: COLORS.success,
    },
    precoNormal: {
        fontSize: 24,
        fontWeight: '800',
        color: COLORS.text,
    },
    infoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    infoLabel: {
        fontSize: 14,
        fontWeight: '700',
        color: COLORS.textMuted,
    },
    infoValue: {
        fontSize: 14,
        fontWeight: '700',
    },
    textSuccess: {
        color: COLORS.success,
    },
    textWarning: {
        color: COLORS.warningText,
    },
    divider: {
        height: 1,
        backgroundColor: COLORS.border,
        marginVertical: 14,
    },
    sectionTitle: {
        fontSize: 15,
        fontWeight: '700',
        color: COLORS.text,
        marginBottom: 6,
    },
    description: {
        fontSize: 14,
        lineHeight: 20,
        color: COLORS.textMuted,
    },
    actionsRow: {
        flexDirection: 'row',
        gap: 10,
        marginTop: 16,
    },
    actionBtn: {
        flex: 1,
        paddingVertical: 13,
        borderRadius: 10,
        alignItems: 'center',
    },
    btnEditar: {
        backgroundColor: COLORS.primary,
    },
    btnEditarText: {
        color: COLORS.white,
        fontWeight: '700',
        fontSize: 15,
    },
    btnExcluir: {
        backgroundColor: COLORS.danger,
    },
    btnExcluirText: {
        color: COLORS.white,
        fontWeight: '700',
        fontSize: 15,
    },
});