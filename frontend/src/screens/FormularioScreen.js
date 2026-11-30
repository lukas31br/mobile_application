import React, { useLayoutEffect, useState } from 'react';
import {
    ActivityIndicator,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { atualizarMaquina, cadastrarMaquina } from '../services/api';
import { COLORS } from '../styles/theme';
import { CATEGORIAS_LISTA, formatarCategoria } from '../utils/formatters';

export default function FormularioScreen({ route, navigation }) {
    const maquinaEdicao = route.params?.maquina || null;
    const isEdicao = Boolean(maquinaEdicao?.id);

    useLayoutEffect(() => {
        navigation.setOptions({
            title: isEdicao ? `Editar Máquina #${maquinaEdicao.id}` : 'Nova Máquina',
        });
    }, [navigation, isEdicao, maquinaEdicao?.id]);

    const [marca, setMarca] = useState(maquinaEdicao?.marca || '');
    const [modelo, setModelo] = useState(maquinaEdicao?.modelo || '');
    const [categoria, setCategoria] = useState(maquinaEdicao?.categoria || '');
    const [ano, setAno] = useState(maquinaEdicao?.ano != null ? String(maquinaEdicao.ano) : '');
    const [preco, setPreco] = useState(
        maquinaEdicao?.preco != null ? String(maquinaEdicao.preco) : ''
    );
    const [estoque, setEstoque] = useState(
        maquinaEdicao?.estoque != null ? String(maquinaEdicao.estoque) : ''
    );
    const [promocao, setPromocao] = useState(
        maquinaEdicao?.promocao != null ? String(maquinaEdicao.promocao) : '0'
    );
    const [imagemUrl, setImagemUrl] = useState(maquinaEdicao?.imagemUrl || '');
    const [descricao, setDescricao] = useState(maquinaEdicao?.descricao || '');

    const [salvando, setSalvando] = useState(false);
    const [erroGeral, setErroGeral] = useState(null);
    const [errosCampos, setErrosCampos] = useState({});

    const validarLocalmente = () => {
        const erros = {};
        if (!marca.trim()) erros.marca = 'A marca é obrigatória';
        if (!modelo.trim()) erros.modelo = 'O modelo é obrigatório';
        if (!categoria) erros.categoria = 'A categoria é obrigatória';

        const anoNum = Number(ano);
        const anoMaximo = new Date().getFullYear() + 1;
        if (!ano.trim() || Number.isNaN(anoNum) || !Number.isInteger(anoNum) || anoNum < 1900) {
            erros.ano = 'Informe um ano válido (mínimo 1900)';
        } else if (anoNum > anoMaximo) {
            erros.ano = `O ano não pode ser superior a ${anoMaximo}`;
        }

        const precoNormalizado = preco.replace(',', '.');
        const precoNum = Number(precoNormalizado);
        if (!preco.trim() || Number.isNaN(precoNum) || precoNum <= 0) {
            erros.preco = 'O preço deve ser maior que zero';
        }

        const estoqueNum = Number(estoque);
        if (!estoque.trim() || Number.isNaN(estoqueNum) || !Number.isInteger(estoqueNum) || estoqueNum < 0) {
            erros.estoque = 'O estoque deve ser um número inteiro não negativo';
        }

        if (promocao.trim()) {
            const promoNum = Number(promocao);
            if (Number.isNaN(promoNum) || !Number.isInteger(promoNum) || promoNum < 0 || promoNum > 100) {
                erros.promocao = 'A promoção deve ser entre 0 e 100%';
            }
        }

        return erros;
    };

    const salvar = async () => {
        setErroGeral(null);
        const errosLocais = validarLocalmente();
        if (Object.keys(errosLocais).length > 0) {
            setErrosCampos(errosLocais);
            setErroGeral('Corrija os campos destacados antes de salvar.');
            return;
        }

        setErrosCampos({});
        setSalvando(true);

        const payload = {
            marca: marca.trim(),
            modelo: modelo.trim(),
            categoria,
            ano: Number(ano),
            preco: Number(preco.replace(',', '.')),
            estoque: Number(estoque),
            promocao: promocao.trim() ? Number(promocao) : 0,
            imagemUrl: imagemUrl.trim() || null,
            descricao: descricao.trim() || null,
        };

        try {
            if (isEdicao) {
                await atualizarMaquina(maquinaEdicao.id, payload);
            } else {
                await cadastrarMaquina(payload);
            }

            navigation.navigate('Catalogo', {
                feedback: {
                    tipo: 'sucesso',
                    texto: isEdicao
                        ? `Máquina "${payload.modelo}" atualizada com sucesso!`
                        : `Máquina "${payload.modelo}" cadastrada com sucesso!`,
                },
            });
        } catch (err) {
            setErroGeral(err.message);
            if (err.errosCampos) {
                setErrosCampos(err.errosCampos);
            }
        } finally {
            setSalvando(false);
        }
    };

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            <Text style={styles.legend}>Campos marcados com * são obrigatórios.</Text>

            {erroGeral && (
                <View style={styles.erroBanner}>
                    <Text style={styles.erroBannerText}>{erroGeral}</Text>
                </View>
            )}

            <View style={styles.card}>
                <Text style={styles.label}>Marca *</Text>
                <TextInput
                    style={[styles.input, errosCampos.marca && styles.inputError]}
                    value={marca}
                    onChangeText={setMarca}
                    placeholder="Ex: Caterpillar"
                    placeholderTextColor={COLORS.textMuted}
                />
                {errosCampos.marca && <Text style={styles.fieldError}>{errosCampos.marca}</Text>}

                <Text style={styles.label}>Modelo *</Text>
                <TextInput
                    style={[styles.input, errosCampos.modelo && styles.inputError]}
                    value={modelo}
                    onChangeText={setModelo}
                    placeholder="Ex: Escavadeira CAT 320"
                    placeholderTextColor={COLORS.textMuted}
                />
                {errosCampos.modelo && <Text style={styles.fieldError}>{errosCampos.modelo}</Text>}

                <Text style={styles.label}>Categoria *</Text>
                <View style={styles.categoryGrid}>
                    {CATEGORIAS_LISTA.map((cat) => (
                        <TouchableOpacity
                            key={cat}
                            style={[styles.catChip, categoria === cat && styles.catChipActive]}
                            onPress={() => setCategoria(cat)}
                        >
                            <Text style={[styles.catChipText, categoria === cat && styles.catChipTextActive]}>
                                {formatarCategoria(cat)}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>
                {errosCampos.categoria && <Text style={styles.fieldError}>{errosCampos.categoria}</Text>}

                <View style={styles.row}>
                    <View style={styles.halfField}>
                        <Text style={styles.label}>Ano *</Text>
                        <TextInput
                            style={[styles.input, errosCampos.ano && styles.inputError]}
                            value={ano}
                            onChangeText={setAno}
                            keyboardType="numeric"
                            placeholder="Ex: 2024"
                            placeholderTextColor={COLORS.textMuted}
                        />
                        {errosCampos.ano && <Text style={styles.fieldError}>{errosCampos.ano}</Text>}
                    </View>

                    <View style={styles.halfField}>
                        <Text style={styles.label}>Estoque *</Text>
                        <TextInput
                            style={[styles.input, errosCampos.estoque && styles.inputError]}
                            value={estoque}
                            onChangeText={setEstoque}
                            keyboardType="numeric"
                            placeholder="Ex: 5"
                            placeholderTextColor={COLORS.textMuted}
                        />
                        {errosCampos.estoque && <Text style={styles.fieldError}>{errosCampos.estoque}</Text>}
                    </View>
                </View>

                <View style={styles.row}>
                    <View style={styles.halfField}>
                        <Text style={styles.label}>Preço (R$) *</Text>
                        <TextInput
                            style={[styles.input, errosCampos.preco && styles.inputError]}
                            value={preco}
                            onChangeText={setPreco}
                            keyboardType="decimal-pad"
                            placeholder="Ex: 450000.00"
                            placeholderTextColor={COLORS.textMuted}
                        />
                        {errosCampos.preco && <Text style={styles.fieldError}>{errosCampos.preco}</Text>}
                    </View>

                    <View style={styles.halfField}>
                        <Text style={styles.label}>Promoção (%) (opcional)</Text>
                        <TextInput
                            style={[styles.input, errosCampos.promocao && styles.inputError]}
                            value={promocao}
                            onChangeText={setPromocao}
                            keyboardType="numeric"
                            placeholder="0 a 100"
                            placeholderTextColor={COLORS.textMuted}
                        />
                        {errosCampos.promocao && <Text style={styles.fieldError}>{errosCampos.promocao}</Text>}
                    </View>
                </View>

                <Text style={styles.label}>URL da Imagem (opcional)</Text>
                <TextInput
                    style={styles.input}
                    value={imagemUrl}
                    onChangeText={setImagemUrl}
                    placeholder="https://exemplo.com/imagem.jpg"
                    placeholderTextColor={COLORS.textMuted}
                    autoCapitalize="none"
                />

                <Text style={styles.label}>Descrição (opcional)</Text>
                <TextInput
                    style={[styles.input, styles.textArea]}
                    value={descricao}
                    onChangeText={setDescricao}
                    placeholder="Detalhes e ficha técnica da máquina..."
                    placeholderTextColor={COLORS.textMuted}
                    multiline
                    numberOfLines={4}
                    textAlignVertical="top"
                />
            </View>

            <View style={styles.actionsRow}>
                <TouchableOpacity
                    style={[styles.btn, styles.btnCancelar]}
                    onPress={() => navigation.goBack()}
                    disabled={salvando}
                >
                    <Text style={styles.btnCancelarText}>Cancelar</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.btn, styles.btnSalvar, salvando && styles.btnDisabled]}
                    onPress={salvar}
                    disabled={salvando}
                >
                    {salvando ? (
                        <ActivityIndicator color={COLORS.white} />
                    ) : (
                        <Text style={styles.btnSalvarText}>
                            {isEdicao ? 'Atualizar Registro' : 'Salvar Registro'}
                        </Text>
                    )}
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
        paddingBottom: 36,
    },
    legend: {
        fontSize: 12,
        color: COLORS.textMuted,
        marginBottom: 10,
    },
    erroBanner: {
        backgroundColor: COLORS.dangerLight,
        padding: 12,
        borderRadius: 8,
        marginBottom: 12,
    },
    erroBannerText: {
        color: COLORS.danger,
        fontWeight: '600',
        fontSize: 13,
    },
    card: {
        backgroundColor: COLORS.card,
        borderRadius: 12,
        padding: 16,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    label: {
        fontSize: 13,
        fontWeight: '700',
        color: COLORS.text,
        marginTop: 10,
        marginBottom: 6,
    },
    input: {
        backgroundColor: COLORS.background,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 10,
        fontSize: 14,
        color: COLORS.text,
    },
    inputError: {
        borderColor: COLORS.danger,
    },
    textArea: {
        minHeight: 90,
    },
    fieldError: {
        color: COLORS.danger,
        fontSize: 12,
        marginTop: 4,
        fontWeight: '600',
    },
    categoryGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    catChip: {
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 8,
        backgroundColor: COLORS.background,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    catChipActive: {
        backgroundColor: COLORS.primary,
        borderColor: COLORS.primary,
    },
    catChipText: {
        fontSize: 12,
        fontWeight: '600',
        color: COLORS.text,
    },
    catChipTextActive: {
        color: COLORS.white,
    },
    row: {
        flexDirection: 'row',
        gap: 10,
    },
    halfField: {
        flex: 1,
    },
    actionsRow: {
        flexDirection: 'row',
        gap: 10,
        marginTop: 16,
    },
    btn: {
        flex: 1,
        paddingVertical: 13,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    btnCancelar: {
        backgroundColor: COLORS.secondary,
    },
    btnCancelarText: {
        color: COLORS.white,
        fontWeight: '700',
        fontSize: 15,
    },
    btnSalvar: {
        backgroundColor: COLORS.primary,
    },
    btnSalvarText: {
        color: COLORS.white,
        fontWeight: '700',
        fontSize: 15,
    },
    btnDisabled: {
        opacity: 0.7,
    },
});
