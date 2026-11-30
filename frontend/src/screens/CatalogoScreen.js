import React, { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Image,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { deletarMaquina, listarMaquinas } from '../services/api';
import { COLORS } from '../styles/theme';
import {
    CATEGORIAS_LISTA,
    formatarCategoria,
    formatarMoeda,
    resolverImagemUrl,
} from '../utils/formatters';

const CAMPOS_ORDENACAO = [
    { label: 'Padrão', value: 'id' },
    { label: 'Preço', value: 'preco' },
    { label: 'Modelo', value: 'modelo' },
    { label: 'Ano', value: 'ano' },
    { label: 'Estoque', value: 'estoque' },
];

export default function CatalogoScreen({ navigation, route }) {
    const [maquinas, setMaquinas] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const [atualizando, setAtualizando] = useState(false);

    const [buscaInput, setBuscaInput] = useState('');
    const [buscaAtiva, setBuscaAtiva] = useState('');
    const [categoriaSelecionada, setCategoriaSelecionada] = useState('');
    const [apenasPromocao, setApenasPromocao] = useState(false);
    const [apenasDisponiveis, setApenasDisponiveis] = useState(false);
    const [ordenarPor, setOrdenarPor] = useState('id');
    const [direcao, setDirecao] = useState('asc');

    const [feedback, setFeedback] = useState(null);

    useEffect(() => {
        if (route.params?.feedback) {
            setFeedback(route.params.feedback);
            navigation.setParams({ feedback: undefined });
        }
    }, [route.params?.feedback, navigation]);

    const carregarMaquinas = useCallback(
        async (silencioso = false) => {
            if (!silencioso) setCarregando(true);
            try {
                const dados = await listarMaquinas({
                    busca: buscaAtiva,
                    categoria: categoriaSelecionada,
                    apenasPromocao,
                    apenasDisponiveis,
                    ordenarPor,
                    direcao,
                });
                setMaquinas(dados || []);
            } catch (err) {
                setFeedback({ tipo: 'erro', texto: err.message });
            } finally {
                setCarregando(false);
                setAtualizando(false);
            }
        },
        [
            buscaAtiva,
            categoriaSelecionada,
            apenasPromocao,
            apenasDisponiveis,
            ordenarPor,
            direcao,
        ]
    );

    useFocusEffect(
        useCallback(() => {
            carregarMaquinas();
        }, [carregarMaquinas])
    );

    const executarBusca = () => {
        setBuscaAtiva(buscaInput.trim());
    };

    const limparFiltros = () => {
        setBuscaInput('');
        setBuscaAtiva('');
        setCategoriaSelecionada('');
        setApenasPromocao(false);
        setApenasDisponiveis(false);
        setOrdenarPor('id');
        setDirecao('asc');
        setFeedback(null);
    };

    const alternarDirecao = () => {
        setDirecao((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    };

    const confirmarExclusao = (maquina) => {
        const executar = async () => {
            try {
                await deletarMaquina(maquina.id);
                setFeedback({
                    tipo: 'sucesso',
                    texto: `Máquina "${maquina.modelo}" excluída com sucesso.`,
                });
                carregarMaquinas(true);
            } catch (err) {
                setFeedback({ tipo: 'erro', texto: err.message });
            }
        };

        if (Platform.OS === 'web') {
            if (window.confirm(`Deseja realmente excluir "${maquina.modelo}"?`)) {
                executar();
            }
            return;
        }

        Alert.alert(
            'Confirmar exclusão',
            `Deseja realmente excluir "${maquina.modelo}" (#${maquina.id})?`,
            [
                { text: 'Cancelar', style: 'cancel' },
                { text: 'Excluir', style: 'destructive', onPress: executar },
            ]
        );
    };

    const renderCard = ({ item }) => {
        const esgotado = item.esgotado ?? (item.estoque == null || item.estoque <= 0);
        const emPromocao = item.emPromocao ?? (item.promocao != null && item.promocao > 0);
        const imagemResolvida = resolverImagemUrl(item.imagemUrl);

        return (
            <View style={styles.card}>
                {imagemResolvida ? (
                    <Image source={{ uri: imagemResolvida }} style={styles.cardImage} resizeMode="cover" />
                ) : (
                    <View style={styles.imagePlaceholder}>
                        <Text style={styles.imagePlaceholderIcon}>🚜</Text>
                        <Text style={styles.imagePlaceholderText}>{item.marca}</Text>
                    </View>
                )}

                <View style={styles.cardBody}>
                    <View style={styles.badgeRow}>
                        <View style={styles.badgeCategoria}>
                            <Text style={styles.badgeCategoriaText}>
                                {formatarCategoria(item.categoria)}
                            </Text>
                        </View>

                        <View style={styles.badgeRightGroup}>
                            {emPromocao && (
                                <View style={styles.badgePromo}>
                                    <Text style={styles.badgePromoText}>-{item.promocao}%</Text>
                                </View>
                            )}
                            <Text style={styles.idText}>#{item.id}</Text>
                        </View>
                    </View>

                    <Text style={styles.cardTitle}>{item.modelo}</Text>
                    <Text style={styles.cardSubtitle}>
                        {item.marca} • Ano {item.ano}
                    </Text>

                    <View style={styles.priceRow}>
                        {emPromocao ? (
                            <View>
                                <Text style={styles.precoAntigo}>{formatarMoeda(item.preco)}</Text>
                                <Text style={styles.precoPromocao}>
                                    {formatarMoeda(item.precoComDesconto ?? item.preco)}
                                </Text>
                            </View>
                        ) : (
                            <Text style={styles.precoNormal}>{formatarMoeda(item.preco)}</Text>
                        )}

                        <View style={[styles.badgeEstoque, esgotado ? styles.badgeEsgotado : styles.badgeDisponivel]}>
                            <Text
                                style={[
                                    styles.badgeEstoqueText,
                                    esgotado ? styles.badgeEsgotadoText : styles.badgeDisponivelText,
                                ]}
                            >
                                {esgotado ? 'Esgotado' : `Estoque: ${item.estoque}`}
                            </Text>
                        </View>
                    </View>

                    <View style={styles.cardActions}>
                        <TouchableOpacity
                            style={[styles.actionBtn, styles.btnDetalhes]}
                            onPress={() => navigation.navigate('Detalhes', { id: item.id, maquinaInicial: item })}
                        >
                            <Text style={styles.btnDetalhesText}>Detalhes</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.actionBtn, styles.btnEditar]}
                            onPress={() => navigation.navigate('Formulario', { maquina: item })}
                        >
                            <Text style={styles.btnEditarText}>Editar</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.actionBtn, styles.btnExcluir]}
                            onPress={() => confirmarExclusao(item)}
                        >
                            <Text style={styles.btnExcluirText}>Excluir</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        );
    };

    return (
        <View style={styles.container}>
            {/* Cabeçalho de ações e pesquisa */}
            <View style={styles.topPanel}>
                <View style={styles.headerActionRow}>
                    <Text style={styles.totalText}>
                        {maquinas.length} {maquinas.length === 1 ? 'máquina' : 'máquinas'}
                    </Text>
                    <TouchableOpacity
                        style={styles.btnNovaMaquina}
                        onPress={() => navigation.navigate('Formulario')}
                    >
                        <Text style={styles.btnNovaMaquinaText}>+ Nova Máquina</Text>
                    </TouchableOpacity>
                </View>

                {feedback && (
                    <View
                        style={[
                            styles.feedbackBanner,
                            feedback.tipo === 'erro' ? styles.feedbackErro : styles.feedbackSucesso,
                        ]}
                    >
                        <Text
                            style={[
                                styles.feedbackText,
                                feedback.tipo === 'erro' ? styles.feedbackErroText : styles.feedbackSucessoText,
                            ]}
                        >
                            {feedback.texto}
                        </Text>
                        <TouchableOpacity onPress={() => setFeedback(null)}>
                            <Text style={styles.feedbackClose}>✕</Text>
                        </TouchableOpacity>
                    </View>
                )}

                {/* Barra de Pesquisa */}
                <View style={styles.searchRow}>
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Buscar por modelo, marca ou ID..."
                        placeholderTextColor={COLORS.textMuted}
                        value={buscaInput}
                        onChangeText={setBuscaInput}
                        onSubmitEditing={executarBusca}
                        returnKeyType="search"
                    />
                    <TouchableOpacity style={styles.searchBtn} onPress={executarBusca}>
                        <Text style={styles.searchBtnText}>Buscar</Text>
                    </TouchableOpacity>
                    {(buscaAtiva || categoriaSelecionada || apenasPromocao || apenasDisponiveis || ordenarPor !== 'id' || direcao !== 'asc') && (
                        <TouchableOpacity style={styles.clearBtn} onPress={limparFiltros}>
                            <Text style={styles.clearBtnText}>Limpar</Text>
                        </TouchableOpacity>
                    )}
                </View>

                {/* Filtro por Categoria */}
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    style={styles.chipsScroll}
                    contentContainerStyle={styles.chipsContent}
                >
                    <TouchableOpacity
                        style={[styles.chip, categoriaSelecionada === '' && styles.chipActive]}
                        onPress={() => setCategoriaSelecionada('')}
                    >
                        <Text style={[styles.chipText, categoriaSelecionada === '' && styles.chipTextActive]}>
                            Todas
                        </Text>
                    </TouchableOpacity>
                    {CATEGORIAS_LISTA.map((cat) => (
                        <TouchableOpacity
                            key={cat}
                            style={[styles.chip, categoriaSelecionada === cat && styles.chipActive]}
                            onPress={() => setCategoriaSelecionada(cat)}
                        >
                            <Text
                                style={[styles.chipText, categoriaSelecionada === cat && styles.chipTextActive]}
                            >
                                {formatarCategoria(cat)}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>

                {/* Filtros rápidos + Ordenação */}
                <View style={styles.filtersBottomRow}>
                    <TouchableOpacity
                        style={[styles.toggleChip, apenasPromocao && styles.toggleChipPromoActive]}
                        onPress={() => setApenasPromocao((v) => !v)}
                    >
                        <Text style={[styles.toggleChipText, apenasPromocao && styles.toggleChipTextActive]}>
                            Promoção
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.toggleChip, apenasDisponiveis && styles.toggleChipDispActive]}
                        onPress={() => setApenasDisponiveis((v) => !v)}
                    >
                        <Text style={[styles.toggleChipText, apenasDisponiveis && styles.toggleChipTextActive]}>
                            Em Estoque
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.directionBtn} onPress={alternarDirecao}>
                        <Text style={styles.directionBtnText}>
                            {direcao === 'asc' ? '↑ Crescente' : '↓ Decrescente'}
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* Seletor de campo de ordenação */}
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.sortRow}
                >
                    <Text style={styles.sortLabel}>Ordenar:</Text>
                    {CAMPOS_ORDENACAO.map((campo) => (
                        <TouchableOpacity
                            key={campo.value}
                            style={[styles.sortChip, ordenarPor === campo.value && styles.sortChipActive]}
                            onPress={() => setOrdenarPor(campo.value)}
                        >
                            <Text
                                style={[
                                    styles.sortChipText,
                                    ordenarPor === campo.value && styles.sortChipTextActive,
                                ]}
                            >
                                {campo.label}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </View>

            {/* Listagem em FlatList */}
            {carregando ? (
                <View style={styles.centered}>
                    <ActivityIndicator size="large" color={COLORS.primary} />
                    <Text style={styles.loadingText}>Carregando máquinas...</Text>
                </View>
            ) : (
                <FlatList
                    data={maquinas}
                    keyExtractor={(item) => String(item.id)}
                    renderItem={renderCard}
                    contentContainerStyle={styles.listContent}
                    refreshing={atualizando}
                    onRefresh={() => {
                        setAtualizando(true);
                        carregarMaquinas(true);
                    }}
                    ListEmptyComponent={
                        <View style={styles.emptyBox}>
                            <Text style={styles.emptyTitle}>Nenhuma máquina encontrada</Text>
                            <Text style={styles.emptySubtitle}>
                                Tente ajustar os filtros ou cadastre uma nova máquina.
                            </Text>
                        </View>
                    }
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    topPanel: {
        backgroundColor: COLORS.card,
        paddingHorizontal: 14,
        paddingTop: 12,
        paddingBottom: 10,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    headerActionRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },
    totalText: {
        fontSize: 14,
        fontWeight: '600',
        color: COLORS.textMuted,
    },
    btnNovaMaquina: {
        backgroundColor: COLORS.primary,
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 8,
    },
    btnNovaMaquinaText: {
        color: COLORS.white,
        fontWeight: '700',
        fontSize: 14,
    },
    feedbackBanner: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderRadius: 8,
        marginBottom: 10,
    },
    feedbackSucesso: {
        backgroundColor: COLORS.successLight,
    },
    feedbackErro: {
        backgroundColor: COLORS.dangerLight,
    },
    feedbackText: {
        flex: 1,
        fontSize: 13,
        fontWeight: '600',
        marginRight: 8,
    },
    feedbackSucessoText: {
        color: COLORS.success,
    },
    feedbackErroText: {
        color: COLORS.danger,
    },
    feedbackClose: {
        fontSize: 15,
        fontWeight: '700',
        color: COLORS.textMuted,
    },
    searchRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 10,
    },
    searchInput: {
        flex: 1,
        backgroundColor: COLORS.background,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 8,
        fontSize: 14,
        color: COLORS.text,
    },
    searchBtn: {
        backgroundColor: COLORS.dark,
        paddingHorizontal: 14,
        paddingVertical: 9,
        borderRadius: 8,
    },
    searchBtnText: {
        color: COLORS.white,
        fontWeight: '600',
        fontSize: 13,
    },
    clearBtn: {
        backgroundColor: COLORS.background,
        borderWidth: 1,
        borderColor: COLORS.border,
        paddingHorizontal: 10,
        paddingVertical: 9,
        borderRadius: 8,
    },
    clearBtnText: {
        color: COLORS.textMuted,
        fontWeight: '600',
        fontSize: 13,
    },
    chipsScroll: {
        marginBottom: 8,
    },
    chipsContent: {
        gap: 6,
    },
    chip: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 16,
        backgroundColor: COLORS.background,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    chipActive: {
        backgroundColor: COLORS.primary,
        borderColor: COLORS.primary,
    },
    chipText: {
        fontSize: 12,
        fontWeight: '600',
        color: COLORS.text,
    },
    chipTextActive: {
        color: COLORS.white,
    },
    filtersBottomRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 8,
    },
    toggleChip: {
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: COLORS.border,
        backgroundColor: COLORS.background,
    },
    toggleChipPromoActive: {
        backgroundColor: COLORS.danger,
        borderColor: COLORS.danger,
    },
    toggleChipDispActive: {
        backgroundColor: COLORS.success,
        borderColor: COLORS.success,
    },
    toggleChipText: {
        fontSize: 12,
        fontWeight: '600',
        color: COLORS.text,
    },
    toggleChipTextActive: {
        color: COLORS.white,
    },
    directionBtn: {
        marginLeft: 'auto',
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 8,
        backgroundColor: COLORS.primaryLight,
    },
    directionBtnText: {
        fontSize: 12,
        fontWeight: '700',
        color: COLORS.primary,
    },
    sortRow: {
        alignItems: 'center',
        gap: 6,
    },
    sortLabel: {
        fontSize: 12,
        fontWeight: '700',
        color: COLORS.textMuted,
        marginRight: 4,
    },
    sortChip: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 6,
        backgroundColor: COLORS.background,
    },
    sortChipActive: {
        backgroundColor: COLORS.dark,
    },
    sortChipText: {
        fontSize: 12,
        color: COLORS.textMuted,
        fontWeight: '600',
    },
    sortChipTextActive: {
        color: COLORS.white,
    },
    listContent: {
        padding: 14,
        gap: 14,
    },
    card: {
        backgroundColor: COLORS.card,
        borderRadius: 12,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: COLORS.border,
        elevation: 2,
        shadowColor: '#000',
        shadowOpacity: 0.06,
        shadowRadius: 6,
        shadowOffset: { width: 0, height: 2 },
    },
    cardImage: {
        width: '100%',
        height: 160,
    },
    imagePlaceholder: {
        height: 110,
        backgroundColor: '#E9ECEF',
        justifyContent: 'center',
        alignItems: 'center',
    },
    imagePlaceholderIcon: {
        fontSize: 34,
    },
    imagePlaceholderText: {
        fontSize: 13,
        fontWeight: '700',
        color: COLORS.textMuted,
        marginTop: 4,
    },
    cardBody: {
        padding: 14,
    },
    badgeRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    badgeCategoria: {
        backgroundColor: COLORS.secondary,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
    },
    badgeCategoriaText: {
        color: COLORS.white,
        fontSize: 11,
        fontWeight: '700',
    },
    badgeRightGroup: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    badgePromo: {
        backgroundColor: COLORS.danger,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
    },
    badgePromoText: {
        color: COLORS.white,
        fontSize: 11,
        fontWeight: '700',
    },
    idText: {
        fontSize: 12,
        fontWeight: '700',
        color: COLORS.textMuted,
    },
    cardTitle: {
        fontSize: 17,
        fontWeight: '700',
        color: COLORS.text,
        marginBottom: 2,
    },
    cardSubtitle: {
        fontSize: 13,
        color: COLORS.textMuted,
        marginBottom: 10,
    },
    priceRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        marginBottom: 12,
    },
    precoAntigo: {
        fontSize: 12,
        color: COLORS.textMuted,
        textDecorationLine: 'line-through',
    },
    precoPromocao: {
        fontSize: 19,
        fontWeight: '800',
        color: COLORS.success,
    },
    precoNormal: {
        fontSize: 19,
        fontWeight: '800',
        color: COLORS.text,
    },
    badgeEstoque: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 6,
    },
    badgeDisponivel: {
        backgroundColor: COLORS.successLight,
    },
    badgeEsgotado: {
        backgroundColor: COLORS.warningLight,
    },
    badgeEstoqueText: {
        fontSize: 12,
        fontWeight: '700',
    },
    badgeDisponivelText: {
        color: COLORS.success,
    },
    badgeEsgotadoText: {
        color: COLORS.warningText,
    },
    cardActions: {
        flexDirection: 'row',
        gap: 8,
        borderTopWidth: 1,
        borderTopColor: COLORS.border,
        paddingTop: 10,
    },
    actionBtn: {
        flex: 1,
        paddingVertical: 8,
        borderRadius: 8,
        alignItems: 'center',
    },
    btnDetalhes: {
        backgroundColor: COLORS.primaryLight,
    },
    btnDetalhesText: {
        color: COLORS.primary,
        fontWeight: '700',
        fontSize: 13,
    },
    btnEditar: {
        backgroundColor: COLORS.warningLight,
    },
    btnEditarText: {
        color: COLORS.warningText,
        fontWeight: '700',
        fontSize: 13,
    },
    btnExcluir: {
        backgroundColor: COLORS.dangerLight,
    },
    btnExcluirText: {
        color: COLORS.danger,
        fontWeight: '700',
        fontSize: 13,
    },
    centered: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        marginTop: 10,
        color: COLORS.textMuted,
        fontSize: 14,
    },
    emptyBox: {
        alignItems: 'center',
        paddingVertical: 48,
        paddingHorizontal: 20,
    },
    emptyTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: COLORS.text,
        marginBottom: 6,
    },
    emptySubtitle: {
        fontSize: 13,
        color: COLORS.textMuted,
        textAlign: 'center',
    },
});